import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const spies = vi.hoisted(() => ({
  errorToast: vi.fn(),
  invalidateBatch: vi.fn(),
  fetch: vi.fn<(url: string, init: RequestInit) => Promise<Response>>(),
}));

vi.mock("@modules/errors", () => ({ errorToast: spies.errorToast }));

vi.mock("@utils/trpc", () => ({
  trpc: { useUtils: () => ({ import: { getBatch: { invalidate: spies.invalidateBatch } } }) },
}));

import { useDropImportCoverUpload } from "../useDropImportCoverUpload";

const image = new File(["img"], "cover.png", { type: "image/png" });

function answer(status: number, body: string): Response {
  return new Response(body, { status });
}

describe("useDropImportCoverUpload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", spies.fetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts the image to the file's cover address and reads the upload again", async () => {
    spies.fetch.mockResolvedValue(answer(200, "{}"));
    const { result } = renderHook(() => useDropImportCoverUpload());

    const stored = await act(() => result.current.upload("file 1/x", image));

    expect(stored).toBe(true);
    const [url, init] = spies.fetch.mock.calls[0];
    expect(url).toBe("/api/v1/import/covers/file%201%2Fx");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("include");
    expect(init.body instanceof FormData ? init.body.get("cover") : null).toBeInstanceOf(File);
    expect(spies.errorToast).not.toHaveBeenCalled();
    expect(spies.invalidateBatch).toHaveBeenCalledTimes(1);
    expect(result.current.isUploading).toBe(false);
  });

  it("toasts the code the server refused with", async () => {
    spies.fetch.mockResolvedValue(answer(415, JSON.stringify({ error: "PLAYLIST_COVER_UNSUPPORTED_TYPE" })));
    const { result } = renderHook(() => useDropImportCoverUpload());

    const stored = await act(() => result.current.upload("f1", image));

    expect(stored).toBe(false);
    expect(spies.errorToast).toHaveBeenCalledWith(
      { data: { appCode: "PLAYLIST_COVER_UNSUPPORTED_TYPE" } },
      "dropImport.coverFailed"
    );
    expect(spies.invalidateBatch).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["a body that is not JSON", "<html>bad gateway</html>"],
    ["a body with no error code", JSON.stringify({ message: "no" })],
  ])("falls back to the plain failure for %s", async (_label, body) => {
    spies.fetch.mockResolvedValue(answer(502, body));
    const { result } = renderHook(() => useDropImportCoverUpload());

    const stored = await act(() => result.current.upload("f1", image));

    expect(stored).toBe(false);
    expect(spies.errorToast).toHaveBeenCalledWith({ data: { appCode: null } }, "dropImport.coverFailed");
  });

  it("reports a request that never reached the server", async () => {
    spies.fetch.mockRejectedValue(new TypeError("network down"));
    const { result } = renderHook(() => useDropImportCoverUpload());

    const stored = await act(() => result.current.upload("f1", image));

    expect(stored).toBe(false);
    expect(spies.errorToast).toHaveBeenCalledWith(null, "dropImport.coverFailed");
    expect(spies.invalidateBatch).toHaveBeenCalledTimes(1);
    expect(result.current.isUploading).toBe(false);
  });

  it("says it is uploading while the request is open", async () => {
    let finish: (response: Response) => void = () => undefined;
    spies.fetch.mockReturnValue(
      new Promise<Response>((resolve) => {
        finish = resolve;
      })
    );
    const { result } = renderHook(() => useDropImportCoverUpload());

    let pending: Promise<boolean> = Promise.resolve(false);
    act(() => {
      pending = result.current.upload("f1", image);
    });
    expect(result.current.isUploading).toBe(true);

    await act(async () => {
      finish(answer(200, "{}"));
      await pending;
    });
    expect(result.current.isUploading).toBe(false);
  });
});
