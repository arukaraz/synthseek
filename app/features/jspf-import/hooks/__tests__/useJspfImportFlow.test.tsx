import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MusicTrack } from "@api/__generated__/types";

import type { CollectionCoverage, CommitImportReport, ImportPreviewResult, TrackCoverage } from "../../types";

const api = vi.hoisted(() => ({
  previewData: undefined as ImportPreviewResult | undefined,
  previewPending: false,
  previewError: null as Error | null,
  previewMutate: vi.fn(),
  previewReset: vi.fn(),
  commitPending: false,
  commitMutate: vi.fn(),
  commitReset: vi.fn(),
  commitReport: undefined as unknown,
  commitFails: false,
}));

vi.mock("@hooks/api/mutations/portability/useImportPreview", () => ({
  useImportPreview: () => ({
    data: api.previewData,
    isPending: api.previewPending,
    error: api.previewError,
    mutate: api.previewMutate,
    reset: api.previewReset,
  }),
}));

vi.mock("@hooks/api/mutations/portability/useImportCommit", () => ({
  useImportCommit: () => ({
    isPending: api.commitPending,
    reset: api.commitReset,
    mutate: (input: unknown, options?: { onSuccess?: (report: unknown) => void; onError?: () => void }) => {
      api.commitMutate(input);
      if (api.commitFails) options?.onError?.();
      else options?.onSuccess?.(api.commitReport);
    },
  }),
}));

const dock = vi.hoisted(() => ({ seed: vi.fn(), setStatus: vi.fn() }));

vi.mock("@hooks/api/subscriptions", async () => {
  const dockModule = await vi.importActual<typeof import("@hooks/api/subscriptions/shared/progressDock")>(
    "@hooks/api/subscriptions/shared/progressDock"
  );
  return {
    buildDockItems: dockModule.buildDockItems,
    deriveTerminalStatus: dockModule.deriveTerminalStatus,
    seedDockJob: dock.seed,
    setDockJobStatus: dock.setStatus,
  };
});

import { useJspfImportFlow } from "../useJspfImportFlow";

const PICKED = { id: "deezer:7", title: "Found by hand", artist: "Someone" } as unknown as MusicTrack;

function coverage(overrides: Partial<TrackCoverage> = {}): TrackCoverage {
  return {
    title: "Digital Love",
    artist: "Daft Punk",
    image: null,
    durationMs: 301_000,
    matched: true,
    kept: false,
    method: "isrc",
    alreadyInLibrary: false,
    ...overrides,
  };
}

function collection(name: string, tracks: TrackCoverage[]): CollectionCoverage {
  return {
    name,
    type: "playlist",
    total: tracks.length,
    matched: tracks.filter((track) => track.matched).length,
    unmatched: tracks.filter((track) => !track.matched).length,
    alreadyInLibrary: tracks.filter((track) => track.alreadyInLibrary).length,
    tracks,
  };
}

function report(overrides: Partial<CommitImportReport> = {}): CommitImportReport {
  return {
    attempted: 1,
    imported: 1,
    alreadyExisted: 0,
    unmatchedTracks: 0,
    failed: 0,
    collections: [{ index: 0, type: "playlist", id: "pl-1", name: "Mix" }],
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.previewData = undefined;
  api.previewPending = false;
  api.previewError = null;
  api.commitPending = false;
  api.commitFails = false;
  api.commitReport = report();
});

describe("the import flow", () => {
  it("starts on the choose step with nothing chosen", () => {
    const { result } = renderHook(() => useJspfImportFlow());

    expect(result.current.step).toBe("choose");
    expect(result.current.preview).toBeUndefined();
    expect(result.current.selected.size).toBe(0);
  });

  it("moves to the check step and asks the server to read the file", () => {
    const { result } = renderHook(() => useJspfImportFlow());

    act(() => {
      result.current.loadPayload("{}", "jspf", "mix.jspf");
    });

    expect(result.current.step).toBe("check");
    expect(api.previewMutate).toHaveBeenCalledWith(
      expect.objectContaining({ content: "{}", format: "jspf", filename: "mix.jspf" })
    );
    expect(result.current.jobId).not.toBe("");
  });

  it("ticks every track the server matched, and leaves the rest alone", () => {
    api.previewData = {
      collections: [collection("Mix", [coverage(), coverage({ matched: false, method: "unmatched" })])],
    };

    const { result } = renderHook(() => useJspfImportFlow());

    expect([...result.current.selected]).toEqual(["0:0"]);
  });

  it("lets the listener untick a track and tick it again", () => {
    api.previewData = { collections: [collection("Mix", [coverage()])] };
    const { result } = renderHook(() => useJspfImportFlow());

    act(() => {
      result.current.toggleTrack(0, 0);
    });
    expect(result.current.selected.size).toBe(0);

    act(() => {
      result.current.toggleTrack(0, 0);
    });
    expect([...result.current.selected]).toEqual(["0:0"]);
  });

  it("ticks a song the listener found by hand", () => {
    api.previewData = { collections: [collection("Mix", [coverage(), coverage({ matched: false })])] };
    const { result } = renderHook(() => useJspfImportFlow());

    act(() => {
      result.current.pickTrack(0, 1, PICKED);
    });

    expect([...result.current.selected]).toEqual(["0:0", "0:1"]);
    expect(result.current.picks.get("0:1")?.song).toBe(PICKED);
  });

  it("reports the preview that is still running, and the reason one failed", () => {
    api.previewPending = true;
    api.previewError = new Error("That file is not a playlist");

    const { result } = renderHook(() => useJspfImportFlow());

    expect(result.current.isPreviewing).toBe(true);
    expect(result.current.errorMessage).toBe("That file is not a playlist");
  });
});

describe("confirming the import", () => {
  beforeEach(() => {
    api.previewData = {
      collections: [collection("Mix", [coverage(), coverage({ title: "Aerodynamic" }), coverage({ matched: false })])],
    };
  });

  function loaded() {
    const hook = renderHook(() => useJspfImportFlow());
    act(() => {
      hook.result.current.loadPayload("{}", "jspf", "mix.jspf");
    });
    return hook;
  }

  it("does nothing before a file has been loaded", () => {
    const { result } = renderHook(() => useJspfImportFlow());

    act(() => {
      result.current.confirm();
    });

    expect(api.commitMutate).not.toHaveBeenCalled();
  });

  it("sends only the tracks the listener left ticked, and the songs found by hand with their catalog id", () => {
    const { result } = loaded();
    act(() => {
      result.current.toggleTrack(0, 1);
      result.current.pickTrack(0, 2, PICKED);
    });

    act(() => {
      result.current.confirm();
    });

    expect(api.commitMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        selection: [[0, 2]],
        picks: [{ collection: 0, track: 2, externalId: "deezer:7" }],
      })
    );
  });

  it("puts the import on the progress dock and stays open on the summary", () => {
    const { result } = loaded();

    act(() => {
      result.current.confirm();
    });

    expect(dock.seed).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "file-import",
        status: "running",
        items: [{ key: "0", name: "Mix", state: "pending" }],
      })
    );
    expect(result.current.step).toBe("done");
    expect(result.current.report).toEqual(report());
    expect(result.current.committed).toEqual({ downloads: 2, held: 0, notFound: 1 });
  });

  it("counts only the songs of the lists that were imported", () => {
    api.previewData = {
      collections: [
        collection("Broken", [coverage(), coverage()]),
        collection("Mix", [coverage(), coverage({ matched: false })]),
      ],
    };
    api.commitReport = report({
      attempted: 2,
      imported: 1,
      failed: 1,
      collections: [{ index: 1, type: "playlist", id: "pl-1", name: "Mix" }],
    });
    const { result } = loaded();

    act(() => {
      result.current.confirm();
    });

    expect(result.current.committed).toEqual({ downloads: 1, held: 0, notFound: 1 });
  });

  it.each([
    [{ imported: 1, failed: 1 }, "partial"],
    [{ imported: 2, failed: 0 }, "complete"],
    [{ imported: 0, failed: 2 }, "failed"],
  ])("closes the dock entry out by what landed (%o)", (counts, status) => {
    api.commitReport = report(counts);
    const { result } = loaded();

    act(() => {
      result.current.confirm();
    });

    expect(dock.setStatus).toHaveBeenCalledWith(result.current.jobId, status);
  });

  it("marks the dock entry failed and stays on check when the import never reached the server", () => {
    api.commitFails = true;
    const { result } = loaded();

    act(() => {
      result.current.confirm();
    });

    expect(dock.setStatus).toHaveBeenCalledWith(result.current.jobId, "failed");
    expect(result.current.step).toBe("check");
  });

  it("reports the commit that is still running", () => {
    api.commitPending = true;

    const { result } = renderHook(() => useJspfImportFlow());

    expect(result.current.isCommitting).toBe(true);
  });
});

describe("stepping back and starting over", () => {
  it("throws the preview away when the listener steps back to choose", () => {
    api.previewData = { collections: [collection("Mix", [coverage()])] };
    const { result } = renderHook(() => useJspfImportFlow());
    act(() => {
      result.current.loadPayload("{}", "jspf", "mix.jspf");
    });

    act(() => {
      result.current.back();
    });

    expect(result.current.step).toBe("choose");
    expect(api.previewReset).toHaveBeenCalled();
  });

  it("clears everything when the modal is opened again", () => {
    api.previewData = { collections: [collection("Mix", [coverage(), coverage({ matched: false })])] };
    const { result } = renderHook(() => useJspfImportFlow());
    act(() => {
      result.current.loadPayload("{}", "jspf", "mix.jspf");
      result.current.pickTrack(0, 1, PICKED);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.step).toBe("choose");
    expect(result.current.jobId).toBe("");
    expect(result.current.picks.size).toBe(0);
    expect(result.current.report).toBeNull();
    expect(api.previewReset).toHaveBeenCalled();
    expect(api.commitReset).toHaveBeenCalled();
  });
});
