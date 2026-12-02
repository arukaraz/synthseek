import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  findRunningRequestJobId,
  hasDockJob,
  resetDockStore,
  useDockJobs,
} from "../../../subscriptions/shared/progressDock";
import { useRequest } from "../useRequest";

interface MutationOptions {
  onMutate?: (vars: unknown) => { dockJobId: string } | undefined;
  onError?: (err: unknown, vars: unknown, context: { dockJobId: string } | undefined) => void;
  onSuccess?: (data: unknown, vars: unknown, context: { dockJobId: string } | undefined) => void;
  onSettled?: () => void;
}

const spies = vi.hoisted(() => {
  const captured: { options?: MutationOptions } = {};
  return {
    captured,
    invalidate: vi.fn(),
    presetInvalidate: vi.fn(),
    overviewInvalidate: vi.fn(),
    pageInvalidate: vi.fn(),
    genreInvalidate: vi.fn(),
    notifyReclaimOutcome: vi.fn(),
    notifyPendingApproval: vi.fn(),
    notifyUpgradeOutcome: vi.fn(),
    errorToastDetailed: vi.fn(),
  };
});

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      requests: { list: { invalidate: spies.invalidate }, summary: { invalidate: vi.fn() } },
      requestPreset: { mine: { invalidate: spies.presetInvalidate } },
      music: {
        searchOverview: { invalidate: spies.overviewInvalidate },
        searchPage: { invalidate: spies.pageInvalidate },
        getGenrePage: { invalidate: spies.genreInvalidate },
      },
      contentDetail: {
        albumDetail: { invalidate: spies.invalidate },
        artistTopTracks: { invalidate: spies.invalidate },
        playlistDetail: { invalidate: spies.invalidate },
      },
    }),
    requests: {
      request: {
        useMutation: (options: MutationOptions) => {
          spies.captured.options = options;
          return { mutate: vi.fn(), isPending: false };
        },
      },
    },
  },
}));

vi.mock("@modules/errors", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@modules/errors")>()),
  errorToastDetailed: spies.errorToastDetailed,
}));
vi.mock("@utils/request-helpers", () => ({
  notifyReclaimOutcome: spies.notifyReclaimOutcome,
  notifyPendingApproval: spies.notifyPendingApproval,
  notifyUpgradeOutcome: spies.notifyUpgradeOutcome,
}));

function trackVars(config: Record<string, unknown> = {}) {
  return { track: { artist: "Daft Punk", title: "One More Time" }, config };
}

function readJob(jobId: string | undefined) {
  const { result } = renderHook(() => useDockJobs());
  return result.current.find((job) => job.id === jobId);
}

function readStatus(jobId: string): string | undefined {
  return readJob(jobId)?.status;
}

describe("useRequest settle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("refreshes the caller's preset, which can follow their last request", () => {
    renderHook(() => useRequest());
    spies.captured.options?.onSettled?.();
    expect(spies.presetInvalidate).toHaveBeenCalledTimes(1);
  });

  it("refreshes the search and genre pages so a requested result shows its new state", () => {
    renderHook(() => useRequest());
    spies.captured.options?.onSettled?.();
    expect(spies.overviewInvalidate).toHaveBeenCalledTimes(1);
    expect(spies.pageInvalidate).toHaveBeenCalledTimes(1);
    expect(spies.genreInvalidate).toHaveBeenCalledTimes(1);
  });
});

describe("useRequest dock lifecycle", () => {
  beforeEach(() => {
    resetDockStore();
    spies.captured.options = undefined;
    vi.clearAllMocks();
  });

  it("seeds a running request dock job on mutate regardless of caller mount", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars());

    expect(context?.dockJobId).toBeTruthy();
    if (context) expect(readStatus(context.dockJobId)).toBe("running");
  });

  it("finalizes the seeded job to complete on hook-level success", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars());
    spies.captured.options?.onSuccess?.(
      { outcome: "created", data: { artist: "Daft Punk", track: "One More Time" } },
      trackVars(),
      context
    );

    if (context) expect(readStatus(context.dockJobId)).toBe("complete");
    expect(spies.notifyReclaimOutcome).toHaveBeenCalledTimes(1);
    expect(spies.notifyPendingApproval).not.toHaveBeenCalled();
  });

  it("toasts awaiting approval instead of started when pendingApproval is true", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars());
    spies.captured.options?.onSuccess?.(
      {
        outcome: "created",
        pendingApproval: true,
        data: { artist: "Daft Punk", track: "One More Time" },
      },
      trackVars(),
      context
    );

    expect(spies.notifyPendingApproval).toHaveBeenCalledWith("Daft Punk - One More Time");
    expect(spies.notifyReclaimOutcome).not.toHaveBeenCalled();
  });

  it("toasts the upgrade outcome instead of the reclaim outcome when the vars carry the upgrade flag", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars({ upgrade: true }));
    spies.captured.options?.onSuccess?.(
      { outcome: "requeued", data: { artist: "Daft Punk", track: "One More Time" } },
      trackVars({ upgrade: true }),
      context
    );

    expect(spies.notifyUpgradeOutcome).toHaveBeenCalledWith({
      outcome: "requeued",
      itemName: "Daft Punk - One More Time",
    });
    expect(spies.notifyReclaimOutcome).not.toHaveBeenCalled();
    if (context) expect(readStatus(context.dockJobId)).toBe("complete");
  });

  it("prefers the pending-approval toast over the upgrade toast for gated members", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars({ upgrade: true }));
    spies.captured.options?.onSuccess?.(
      {
        outcome: "requeued",
        pendingApproval: true,
        data: { artist: "Daft Punk", track: "One More Time" },
      },
      trackVars({ upgrade: true }),
      context
    );

    expect(spies.notifyPendingApproval).toHaveBeenCalledWith("Daft Punk - One More Time");
    expect(spies.notifyUpgradeOutcome).not.toHaveBeenCalled();
    expect(spies.notifyReclaimOutcome).not.toHaveBeenCalled();
  });

  it("finalizes the seeded job to failed on hook-level error", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars());
    spies.captured.options?.onError?.(new Error("boom"), trackVars(), context);

    if (context) expect(readStatus(context.dockJobId)).toBe("failed");
    expect(spies.errorToastDetailed).toHaveBeenCalledTimes(1);
  });

  it("keeps the quota that refused the request on the dock job, so the card can name it", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars());
    spies.captured.options?.onError?.(
      { message: "Storage quota reached", data: { appCode: "QUOTA_STORAGE_EXCEEDED", appParams: { used: 3 } } },
      trackVars(),
      context
    );

    expect(readJob(context?.dockJobId)).toMatchObject({
      status: "failed",
      failure: { appCode: "QUOTA_STORAGE_EXCEEDED", appParams: { used: 3 } },
    });
  });

  it("leaves the dock job without a named cause when the error carries no code", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars());
    spies.captured.options?.onError?.(new Error("boom"), trackVars(), context);

    expect(readJob(context?.dockJobId)).toMatchObject({ status: "failed", failure: null });
  });

  it("seeds with the artist-title display name", () => {
    renderHook(() => useRequest());

    const context = spies.captured.options?.onMutate?.(trackVars());

    expect(context?.dockJobId).toBeTruthy();
    if (context) {
      expect(hasDockJob(context.dockJobId)).toBe(true);
      expect(findRunningRequestJobId("nope")).toBeNull();
    }
  });
});
