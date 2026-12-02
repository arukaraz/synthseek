import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetDockStore, useDockJobs } from "../../../subscriptions/shared/progressDock";
import { useBatchRequest } from "../useBatchRequest";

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
    notifyReclaimOutcome: vi.fn(),
    notifyPendingApproval: vi.fn(),
    errorToastDetailed: vi.fn(),
  };
});

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      requests: { list: { invalidate: spies.invalidate }, summary: { invalidate: vi.fn() } },
      requestPreset: { mine: { invalidate: spies.presetInvalidate } },
      music: {
        searchOverview: { invalidate: vi.fn() },
        searchPage: { invalidate: vi.fn() },
        getGenrePage: { invalidate: vi.fn() },
      },
      contentDetail: {
        albumDetail: { invalidate: spies.invalidate },
        artistTopTracks: { invalidate: spies.invalidate },
        playlistDetail: { invalidate: spies.invalidate },
      },
    }),
    requests: {
      batchRequest: {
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
}));

function albumVars() {
  return { name: "Discovery", artist: "Daft Punk", tracks: [{}, {}, {}] };
}

function readJob(jobId: string | undefined) {
  const { result } = renderHook(() => useDockJobs());
  return result.current.find((job) => job.id === jobId);
}

function readStatus(jobId: string): string | undefined {
  return readJob(jobId)?.status;
}

describe("useBatchRequest settle", () => {
  it("refreshes the caller's preset, which can follow their last request", () => {
    renderHook(() => useBatchRequest());
    spies.captured.options?.onSettled?.();
    expect(spies.presetInvalidate).toHaveBeenCalledTimes(1);
  });
});

describe("useBatchRequest dock lifecycle", () => {
  beforeEach(() => {
    resetDockStore();
    spies.captured.options = undefined;
    vi.clearAllMocks();
  });

  it("seeds a running request dock job on mutate", () => {
    renderHook(() => useBatchRequest());

    const context = spies.captured.options?.onMutate?.(albumVars());

    expect(context?.dockJobId).toBeTruthy();
    if (context) expect(readStatus(context.dockJobId)).toBe("running");
  });

  it("finalizes the seeded job to complete on hook-level success", () => {
    renderHook(() => useBatchRequest());

    const context = spies.captured.options?.onMutate?.(albumVars());
    spies.captured.options?.onSuccess?.({ outcome: "created", data: { name: "Discovery" } }, albumVars(), context);

    if (context) expect(readStatus(context.dockJobId)).toBe("complete");
    expect(spies.notifyReclaimOutcome).toHaveBeenCalledTimes(1);
    expect(spies.notifyPendingApproval).not.toHaveBeenCalled();
  });

  it("toasts awaiting approval instead of started when pendingApproval is true", () => {
    renderHook(() => useBatchRequest());

    const context = spies.captured.options?.onMutate?.(albumVars());
    spies.captured.options?.onSuccess?.(
      { outcome: "created", pendingApproval: true, data: { name: "Discovery" } },
      albumVars(),
      context
    );

    expect(spies.notifyPendingApproval).toHaveBeenCalledWith("Discovery");
    expect(spies.notifyReclaimOutcome).not.toHaveBeenCalled();
  });

  it("finalizes the seeded job to failed on hook-level error", () => {
    renderHook(() => useBatchRequest());

    const context = spies.captured.options?.onMutate?.(albumVars());
    spies.captured.options?.onError?.(new Error("boom"), albumVars(), context);

    if (context) expect(readStatus(context.dockJobId)).toBe("failed");
    expect(spies.errorToastDetailed).toHaveBeenCalledTimes(1);
  });

  it("keeps the quota that refused the album on the dock job, so the card can name it", () => {
    renderHook(() => useBatchRequest());

    const context = spies.captured.options?.onMutate?.(albumVars());
    spies.captured.options?.onError?.(
      { message: "The library is full", data: { appCode: "QUOTA_LIBRARY_FULL", appParams: { used: 3 } } },
      albumVars(),
      context
    );

    expect(readJob(context?.dockJobId)).toMatchObject({
      status: "failed",
      failure: { appCode: "QUOTA_LIBRARY_FULL", appParams: { used: 3 } },
    });
  });
});
