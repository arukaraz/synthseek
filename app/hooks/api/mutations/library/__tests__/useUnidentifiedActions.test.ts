import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

interface MutationOptions {
  onSuccess?: (data: unknown, variables: unknown) => void;
  onError?: (err: unknown) => void;
}

interface ToastOptions {
  duration?: number;
  action?: { label: string; onClick: () => void };
}

const spies = vi.hoisted(() => {
  const captured: Record<string, MutationOptions | undefined> = {};
  return {
    captured,
    invalidateList: vi.fn(),
    invalidateStatus: vi.fn(),
    invalidateDuplicates: vi.fn(),
    unignore: vi.fn(),
    errorToast: vi.fn(),
    toastSuccess: vi.fn<(message: string, options?: ToastOptions) => void>(),
    toastInfo: vi.fn(),
    toastWarning: vi.fn(),
  };
});

vi.mock("sonner", () => ({
  toast: { success: spies.toastSuccess, info: spies.toastInfo, warning: spies.toastWarning },
}));

vi.mock("@modules/errors", () => ({ errorToast: spies.errorToast }));

vi.mock("../../../subscriptions/shared/libraryInvalidation", () => ({ invalidateLibraryViewsNow: vi.fn() }));

function procedure(name: string) {
  return {
    useMutation: (options: MutationOptions) => {
      spies.captured[name] = options;
      return { mutate: vi.fn(), isPending: false };
    },
  };
}

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      library: {
        scan: {
          status: { invalidate: spies.invalidateStatus },
          duplicateGroups: { invalidate: spies.invalidateDuplicates },
          unidentified: { list: { invalidate: spies.invalidateList } },
        },
      },
      client: { library: { scan: { unidentified: { unignore: { mutate: spies.unignore } } } } },
    }),
    library: {
      scan: {
        unidentified: {
          ignore: procedure("ignore"),
          assign: procedure("assign"),
          keepLinks: procedure("keepLinks"),
          keepAsLocal: procedure("keepAsLocal"),
          rejectLinks: procedure("rejectLinks"),
        },
      },
    },
  },
}));

import { TOAST_ACTION_DURATION_MS } from "@components/ui/Toaster/constants";

import {
  useAssignUnidentified,
  useIgnoreUnidentified,
  useKeepUnidentifiedAsLocal,
  useKeepVersionLinks,
  useRejectVersionLinks,
} from "../useUnidentifiedActions";

beforeEach(() => {
  vi.clearAllMocks();
  spies.unignore.mockResolvedValue({ restored: 2 });
});

function undoAction(): { label: string; onClick: () => void } {
  const options = spies.toastSuccess.mock.calls[0]?.[1];
  if (options?.action === undefined) throw new Error("the toast offered no undo");
  return options.action;
}

describe("useIgnoreUnidentified", () => {
  it("offers an undo that brings the same files back without searching them again", async () => {
    renderHook(() => useIgnoreUnidentified());
    spies.captured.ignore?.onSuccess?.({ ignored: 2 }, { fileIds: ["a", "b"] });

    undoAction().onClick();

    expect(spies.unignore).toHaveBeenCalledWith({ fileIds: ["a", "b"], searchAgain: false });
    await waitFor(() => expect(spies.invalidateList).toHaveBeenCalledTimes(2));
  });

  it("keeps the undo on screen long enough to reach it", () => {
    renderHook(() => useIgnoreUnidentified());
    spies.captured.ignore?.onSuccess?.({ ignored: 2 }, { fileIds: ["a", "b"] });

    expect(spies.toastSuccess.mock.calls[0]?.[1]?.duration).toBe(TOAST_ACTION_DURATION_MS);
  });

  it("reports an undo that failed", async () => {
    spies.unignore.mockRejectedValue(new Error("offline"));
    renderHook(() => useIgnoreUnidentified());
    spies.captured.ignore?.onSuccess?.({ ignored: 1 }, { fileIds: ["a"] });

    undoAction().onClick();

    await waitFor(() => expect(spies.errorToast).toHaveBeenCalled());
  });

  it("says nothing when no file was ignored", () => {
    renderHook(() => useIgnoreUnidentified());
    spies.captured.ignore?.onSuccess?.({ ignored: 0 }, { fileIds: ["a"] });

    expect(spies.toastSuccess).not.toHaveBeenCalled();
    expect(spies.invalidateList).toHaveBeenCalledOnce();
  });
});

describe("keeping or rejecting a doubted link", () => {
  it("refreshes the review list and the scan counts, and says how many links were kept", () => {
    renderHook(() => useKeepVersionLinks());
    spies.captured.keepLinks?.onSuccess?.({ kept: 1 }, { fileIds: ["a"] });

    expect(spies.toastSuccess).toHaveBeenCalledOnce();
    expect(spies.invalidateList).toHaveBeenCalledOnce();
    expect(spies.invalidateStatus).toHaveBeenCalledOnce();
  });

  it("refreshes the review list after a rejection, and stays quiet when nothing was rejected", () => {
    renderHook(() => useRejectVersionLinks());
    spies.captured.rejectLinks?.onSuccess?.(
      { outcome: "done", rejected: 0, keptTheirName: 0, unheard: 0 },
      { fileIds: ["a"] }
    );

    expect(spies.toastInfo).not.toHaveBeenCalled();
    expect(spies.invalidateList).toHaveBeenCalledOnce();

    spies.captured.rejectLinks?.onSuccess?.(
      { outcome: "done", rejected: 2, keptTheirName: 0, unheard: 0 },
      { fileIds: ["a", "b"] }
    );
    expect(spies.toastInfo).toHaveBeenCalledOnce();
    expect(spies.toastWarning).not.toHaveBeenCalled();
  });

  it("warns when a rejected file could not be renamed, since its new download may not fit beside it", () => {
    renderHook(() => useRejectVersionLinks());
    spies.captured.rejectLinks?.onSuccess?.(
      { outcome: "done", rejected: 1, keptTheirName: 1, unheard: 0 },
      { fileIds: ["a"] }
    );

    expect(spies.toastWarning).toHaveBeenCalledOnce();
  });

  it("warns when a rejected file's audio could not be read, since a download that sounds like it is not refused", () => {
    renderHook(() => useRejectVersionLinks());
    spies.captured.rejectLinks?.onSuccess?.(
      { outcome: "done", rejected: 1, keptTheirName: 0, unheard: 1 },
      { fileIds: ["a"] }
    );

    expect(spies.toastWarning).toHaveBeenCalledOnce();
    expect(spies.toastWarning).toHaveBeenCalledWith(expect.stringContaining("could not be read"));
  });

  it("says the library is busy and refreshes nothing when another job holds it", () => {
    renderHook(() => useRejectVersionLinks());
    spies.captured.rejectLinks?.onSuccess?.({ outcome: "busy" }, { fileIds: ["a"] });

    expect(spies.toastWarning).toHaveBeenCalledOnce();
    expect(spies.toastInfo).not.toHaveBeenCalled();
    expect(spies.invalidateList).not.toHaveBeenCalled();
  });
});

describe("keeping files as their own songs", () => {
  it("warns apart about the songs it kept whose album details or cover could not be saved", () => {
    renderHook(() => useKeepUnidentifiedAsLocal());
    spies.captured.keepAsLocal?.onSuccess?.(
      { kept: 2, withoutAlbum: 1, untagged: 0, skipped: 0 },
      { fileIds: ["a", "b"] }
    );

    expect(spies.toastSuccess).toHaveBeenCalledOnce();
    expect(spies.toastWarning).toHaveBeenCalledOnce();
    expect(spies.toastWarning.mock.calls[0]?.[0]).toMatch(/could not be saved/);
  });

  it("says nothing more when every kept song got its album details", () => {
    renderHook(() => useKeepUnidentifiedAsLocal());
    spies.captured.keepAsLocal?.onSuccess?.(
      { kept: 2, withoutAlbum: 0, untagged: 0, skipped: 0 },
      { fileIds: ["a", "b"] }
    );

    expect(spies.toastSuccess).toHaveBeenCalledOnce();
    expect(spies.toastWarning).not.toHaveBeenCalled();
  });
});

describe("useAssignUnidentified", () => {
  it("tells apart what was added, filed as a second copy, ignored and left out", () => {
    renderHook(() => useAssignUnidentified());
    spies.captured.assign?.onSuccess?.({ added: 3, alternates: 1, ignored: 2, skipped: 1 }, undefined);

    expect(spies.toastSuccess).toHaveBeenCalledTimes(2);
    expect(spies.toastInfo).toHaveBeenCalledOnce();
    expect(spies.toastWarning).toHaveBeenCalledOnce();
    expect(spies.invalidateDuplicates).toHaveBeenCalledOnce();
  });
});
