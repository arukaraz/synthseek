import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UPLOAD_PART_MAX_BYTES, useDropImportUpload } from "../useDropImportUpload";

const spies = vi.hoisted(() => ({
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { success: spies.toastSuccess, error: spies.toastError },
}));

vi.mock("@locale", () => ({
  default: { t: (key: string, vars?: Record<string, unknown>) => (vars ? `${key}:${JSON.stringify(vars)}` : key) },
}));

interface FakeResponse {
  kind: "load" | "network-error";
  status?: number;
  body?: string;
}

const fake: {
  response: FakeResponse;
  queued: FakeResponse[];
  sentForms: FormData[];
  urls: string[];
  afterLoad: (() => void) | null;
  holdLoads: boolean;
  held: Array<() => void>;
  holdBodies: boolean;
  heldBodies: Array<() => void>;
} = {
  response: { kind: "load", status: 201, body: "{}" },
  queued: [],
  sentForms: [],
  urls: [],
  afterLoad: null,
  holdLoads: false,
  held: [],
  holdBodies: false,
  heldBodies: [],
};

class FakeXMLHttpRequest {
  status = 0;
  responseText = "";
  withCredentials = false;
  upload: { onprogress: ((event: ProgressEvent) => void) | null; onload: (() => void) | null } = {
    onprogress: null,
    onload: null,
  };
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onabort: (() => void) | null = null;

  open(_method: string, url: string): void {
    fake.urls.push(url);
  }

  abort(): void {}

  send(form: FormData): void {
    fake.sentForms.push(form);
    const response = fake.queued.shift() ?? fake.response;
    queueMicrotask(() => {
      if (response.kind === "network-error") {
        this.onerror?.();
        return;
      }
      this.status = response.status ?? 0;
      this.responseText = response.body ?? "";
      this.upload.onprogress?.(new ProgressEvent("progress", { lengthComputable: true, loaded: 5, total: 10 }));
      const load = () => {
        this.onload?.();
        fake.afterLoad?.();
      };
      const sendBody = () => {
        this.upload.onload?.();
        if (fake.holdLoads) fake.held.push(load);
        else load();
      };
      if (fake.holdBodies) fake.heldBodies.push(sendBody);
      else sendBody();
    });
  }
}

function sizedFile(name: string, bytes: number): File {
  const file = new File(["x"], name);
  Object.defineProperty(file, "size", { value: bytes });
  return file;
}

function created(batchId: string, totalFiles: number, rejected: unknown[] = []): FakeResponse {
  return { kind: "load", status: 201, body: JSON.stringify({ batchId, totalFiles, rejected }) };
}

const HALF_PART = UPLOAD_PART_MAX_BYTES / 2;

describe("useDropImportUpload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fake.sentForms = [];
    fake.urls = [];
    fake.queued = [];
    fake.afterLoad = null;
    fake.holdLoads = false;
    fake.held = [];
    fake.holdBodies = false;
    fake.heldBodies = [];
    fake.response = { kind: "load", status: 201, body: "{}" };
    vi.stubGlobal("XMLHttpRequest", FakeXMLHttpRequest);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the parsed success payload and toasts upload complete", async () => {
    fake.response = {
      kind: "load",
      status: 201,
      body: JSON.stringify({
        batchId: "batch-1",
        totalFiles: 2,
        rejected: [{ name: "notes.txt", reason: "unsupportedType" }],
      }),
    };
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() => result.current.upload([new File(["a"], "a.mp3"), new File(["b"], "b.mp3")]));

    expect(outcome).toEqual({
      ok: true,
      batchId: "batch-1",
      totalFiles: 2,
      rejected: [{ name: "notes.txt", reason: "unsupportedType" }],
    });
    expect(spies.toastSuccess).toHaveBeenCalledTimes(1);
    expect(fake.sentForms[0].getAll("files")).toHaveLength(2);
  });

  it("returns the typed error code and toasts the mapped message", async () => {
    fake.response = { kind: "load", status: 413, body: JSON.stringify({ error: "batchTooLarge" }) };
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() => result.current.upload([new File(["a"], "a.mp3")]));

    expect(outcome).toEqual({ ok: false, code: "batchTooLarge", rejected: [] });
    expect(spies.toastError).toHaveBeenCalledTimes(1);
    expect(String(spies.toastError.mock.calls[0][0])).toContain("batchTooLarge");
  });

  it("carries the rejected entries of a noAcceptedFiles failure", async () => {
    fake.response = {
      kind: "load",
      status: 400,
      body: JSON.stringify({ error: "noAcceptedFiles", rejected: [{ name: "notes.txt", reason: "unsupportedType" }] }),
    };
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() => result.current.upload([new File(["a"], "a.txt")]));

    expect(outcome.ok).toBe(false);
    expect(outcome.rejected).toEqual([{ name: "notes.txt", reason: "unsupportedType" }]);
  });

  it("starts a new upload at the bare address", async () => {
    const { result } = renderHook(() => useDropImportUpload());

    await act(() => result.current.upload([new File(["a"], "a.mp3")]));

    expect(fake.urls).toEqual(["/api/v1/import/upload"]);
  });

  it("names the upload it adds files to, escaped", async () => {
    const { result } = renderHook(() => useDropImportUpload());

    await act(() => result.current.upload([new File(["a"], "a.mp3")], "batch 1&x"));

    expect(fake.urls).toEqual(["/api/v1/import/upload?batchId=batch%201%26x"]);
  });

  it("says the upload is gone when its batch no longer exists", async () => {
    fake.response = { kind: "load", status: 404, body: JSON.stringify({ error: "batchNotFound" }) };
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() => result.current.upload([new File(["a"], "a.mp3")], "batch-1"));

    expect(outcome).toEqual({ ok: false, code: "batchNotFound", rejected: [] });
    expect(String(spies.toastError.mock.calls[0][0])).toContain("batchNotFound");
  });

  it("normalizes an unknown server code to uploadFailed", async () => {
    fake.response = { kind: "load", status: 500, body: JSON.stringify({ error: "somethingNew" }) };
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() => result.current.upload([new File(["a"], "a.mp3")]));

    expect(outcome).toEqual({ ok: false, code: "uploadFailed", rejected: [] });
  });

  it("maps a network error to uploadFailed", async () => {
    fake.response = { kind: "network-error" };
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() => result.current.upload([new File(["a"], "a.mp3")]));

    expect(outcome).toEqual({ ok: false, code: "uploadFailed", rejected: [] });
    expect(spies.toastError).toHaveBeenCalledTimes(1);
  });

  it("sends files past the part size in parts that add to the batch the first one opened", async () => {
    fake.queued = [created("batch-1", 2), created("batch-1", 3)];
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() =>
      result.current.upload([sizedFile("a.mp3", HALF_PART), sizedFile("b.mp3", HALF_PART), sizedFile("c.mp3", 10)])
    );

    expect(fake.urls).toEqual(["/api/v1/import/upload", "/api/v1/import/upload?batchId=batch-1"]);
    expect(fake.sentForms.map((form) => form.getAll("files").length)).toEqual([2, 1]);
    expect(outcome).toEqual({ ok: true, batchId: "batch-1", totalFiles: 3, rejected: [] });
    expect(spies.toastSuccess).toHaveBeenCalledTimes(1);
  });

  it("adds every part to the batch it was given", async () => {
    fake.queued = [created("batch-9", 4), created("batch-9", 5)];
    const { result } = renderHook(() => useDropImportUpload());

    await act(() =>
      result.current.upload([sizedFile("a.mp3", UPLOAD_PART_MAX_BYTES), sizedFile("b.mp3", 10)], "batch-9")
    );

    expect(fake.urls).toEqual(["/api/v1/import/upload?batchId=batch-9", "/api/v1/import/upload?batchId=batch-9"]);
  });

  it("reports the progress of all parts against the size of every file", async () => {
    fake.queued = [created("batch-1", 1), created("batch-1", 2)];
    fake.holdLoads = true;
    const { result } = renderHook(() => useDropImportUpload());
    const total = UPLOAD_PART_MAX_BYTES * 2;
    let done: Promise<unknown> = Promise.resolve();

    act(() => {
      done = result.current.upload([
        sizedFile("a.mp3", UPLOAD_PART_MAX_BYTES),
        sizedFile("b.mp3", UPLOAD_PART_MAX_BYTES),
      ]);
    });
    await waitFor(() => expect(result.current.progress).toEqual({ sentBytes: HALF_PART, totalBytes: total }));

    act(() => fake.held.shift()?.());
    await waitFor(() =>
      expect(result.current.progress).toEqual({ sentBytes: UPLOAD_PART_MAX_BYTES + HALF_PART, totalBytes: total })
    );

    await act(async () => {
      fake.held.shift()?.();
      await done;
    });
  });

  it("keeps the batch the first parts opened when a later part fails, and says it failed", async () => {
    fake.queued = [
      created("batch-1", 1),
      { kind: "load", status: 500, body: JSON.stringify({ error: "uploadFailed" }) },
    ];
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() =>
      result.current.upload([sizedFile("a.mp3", UPLOAD_PART_MAX_BYTES), sizedFile("b.mp3", 10)])
    );

    expect(outcome).toEqual({ ok: true, batchId: "batch-1", totalFiles: 1, rejected: [] });
    expect(spies.toastSuccess).not.toHaveBeenCalled();
    expect(String(spies.toastError.mock.calls[0][0])).toContain("uploadFailed");
  });

  it("says how many files a refused later part left out, counting the parts after it", async () => {
    fake.queued = [
      { kind: "load", status: 400, body: JSON.stringify({ error: "noAcceptedFiles", rejected: [] }) },
      created("batch-1", 1),
      { kind: "load", status: 413, body: JSON.stringify({ error: "tooManyFiles" }) },
    ];
    const { result } = renderHook(() => useDropImportUpload());

    await act(() =>
      result.current.upload([
        sizedFile("notes.txt", UPLOAD_PART_MAX_BYTES),
        sizedFile("a.mp3", UPLOAD_PART_MAX_BYTES),
        sizedFile("b.mp3", UPLOAD_PART_MAX_BYTES),
        sizedFile("c.mp3", 10),
        sizedFile("d.mp3", 10),
      ])
    );

    expect(fake.urls).toHaveLength(3);
    expect(spies.toastError).toHaveBeenCalledTimes(1);
    expect(String(spies.toastError.mock.calls[0][0])).toContain("tooManyFiles");
    expect(spies.toastError.mock.calls[0][1]).toEqual({
      description: `mutations:dropImport.partNotSent:${JSON.stringify({ count: 3 })}`,
    });
  });

  it("goes on past a part that held no accepted file and keeps what it refused", async () => {
    fake.queued = [
      {
        kind: "load",
        status: 400,
        body: JSON.stringify({
          error: "noAcceptedFiles",
          rejected: [{ name: "notes.txt", reason: "unsupportedType" }],
        }),
      },
      created("batch-2", 1),
    ];
    const { result } = renderHook(() => useDropImportUpload());

    const outcome = await act(() =>
      result.current.upload([sizedFile("notes.txt", UPLOAD_PART_MAX_BYTES), sizedFile("b.mp3", 10)])
    );

    expect(fake.urls).toEqual(["/api/v1/import/upload", "/api/v1/import/upload"]);
    expect(outcome).toEqual({
      ok: true,
      batchId: "batch-2",
      totalFiles: 1,
      rejected: [{ name: "notes.txt", reason: "unsupportedType" }],
    });
  });

  it("tells the one who stops it that a part may be stored once its body was sent, before the answer comes back", async () => {
    fake.queued = [created("batch-1", 1)];
    fake.holdLoads = true;
    const { result } = renderHook(() => useDropImportUpload());
    let done: Promise<unknown> = Promise.resolve();

    act(() => {
      done = result.current.upload([sizedFile("a.mp3", 10)], "batch-1");
    });
    await waitFor(() => expect(fake.held).toHaveLength(1));
    let answerPending = false;
    act(() => {
      answerPending = result.current.cancel();
    });
    await act(async () => {
      fake.held.shift()?.();
      await done;
    });

    expect(answerPending).toBe(true);
  });

  it("tells the one who stops it that nothing was sent when a new upload stops before its first body, after an earlier one sent", async () => {
    fake.queued = [created("batch-1", 1), created("batch-1", 2)];
    const { result } = renderHook(() => useDropImportUpload());

    await act(async () => {
      await result.current.upload([sizedFile("a.mp3", 10)], "batch-1");
    });

    fake.holdBodies = true;
    let done: Promise<unknown> = Promise.resolve();
    act(() => {
      done = result.current.upload([sizedFile("b.mp3", 10)], "batch-1");
    });
    await waitFor(() => expect(fake.heldBodies).toHaveLength(1));
    let beforeBody = true;
    act(() => {
      beforeBody = result.current.cancel();
    });
    await act(async () => {
      fake.heldBodies.shift()?.();
      await done;
    });

    expect(beforeBody).toBe(false);
  });

  it("stops before the next part when cancelled and keeps what already arrived", async () => {
    fake.queued = [created("batch-1", 1), created("batch-1", 2)];
    const { result } = renderHook(() => useDropImportUpload());
    fake.afterLoad = () => result.current.cancel();

    const outcome = await act(() =>
      result.current.upload([sizedFile("a.mp3", UPLOAD_PART_MAX_BYTES), sizedFile("b.mp3", 10)])
    );

    expect(fake.urls).toHaveLength(1);
    expect(outcome).toEqual({ ok: true, batchId: "batch-1", totalFiles: 1, rejected: [] });
    expect(spies.toastError).not.toHaveBeenCalled();
    expect(spies.toastSuccess).not.toHaveBeenCalled();
  });
});
