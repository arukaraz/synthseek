import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enErrors from "@modules/i18n/messages/en/errors.json";
import enMutations from "@modules/i18n/messages/en/mutations.json";

interface MutationOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (err: unknown) => void;
}

const spies = vi.hoisted(() => ({
  captured: {} as { remove?: MutationOptions; folders?: MutationOptions },
  invalidateLeftovers: vi.fn(),
  invalidateEmptyFolders: vi.fn(),
  invalidateUsage: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  toastInfo: vi.fn(),
  toastWarning: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    success: spies.toastSuccess,
    error: spies.toastError,
    info: spies.toastInfo,
    warning: spies.toastWarning,
  },
}));

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      settings: {
        disk: {
          leftovers: { invalidate: spies.invalidateLeftovers },
          emptyFolders: { invalidate: spies.invalidateEmptyFolders },
          usage: { invalidate: spies.invalidateUsage },
        },
      },
    }),
    settings: {
      disk: {
        deleteLeftover: {
          useMutation: (options: MutationOptions) => {
            spies.captured.remove = options;
            return { mutate: vi.fn(), isPending: false };
          },
        },
        removeEmptyFolders: {
          useMutation: (options: MutationOptions) => {
            spies.captured.folders = options;
            return { mutate: vi.fn(), isPending: false };
          },
        },
      },
    },
  },
}));

import { useDeleteLeftover, useRemoveEmptyFolders } from "../useDownloadsFolder";

describe("useDeleteLeftover", () => {
  beforeEach(() => {
    spies.captured.remove = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the list, the disk use and the folder count the delete can change, then toasts the freed size", () => {
    renderHook(() => useDeleteLeftover());

    spies.captured.remove?.onSuccess?.({ freedBytes: 5 * 1024 * 1024 });

    expect(spies.invalidateLeftovers).toHaveBeenCalledTimes(1);
    expect(spies.invalidateUsage).toHaveBeenCalledTimes(1);
    expect(spies.invalidateEmptyFolders).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith("File deleted, 5.0 MB freed");
  });

  it("explains a refusal with the copy of its app error code", () => {
    renderHook(() => useDeleteLeftover());

    spies.captured.remove?.onError?.({ data: { appCode: "DOWNLOADS_LEFTOVER_IN_USE" } });

    expect(spies.toastError).toHaveBeenCalledWith(enErrors.DOWNLOADS_LEFTOVER_IN_USE.title, {
      description: enErrors.DOWNLOADS_LEFTOVER_IN_USE.description,
      duration: undefined,
    });
  });

  it("toasts the fallback message on an uncoded failure", () => {
    renderHook(() => useDeleteLeftover());

    spies.captured.remove?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.leftoverDeleteFailed);
  });
});

describe("useRemoveEmptyFolders", () => {
  beforeEach(() => {
    spies.captured.folders = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the folder count and the disk use, then toasts how many were removed", () => {
    renderHook(() => useRemoveEmptyFolders());

    spies.captured.folders?.onSuccess?.({ removedCount: 3 });

    expect(spies.invalidateEmptyFolders).toHaveBeenCalledTimes(1);
    expect(spies.invalidateUsage).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith("3 empty folders removed");
  });

  it("writes a count in the thousands with its separator", () => {
    renderHook(() => useRemoveEmptyFolders());

    spies.captured.folders?.onSuccess?.({ removedCount: 1183 });

    expect(spies.toastSuccess).toHaveBeenCalledWith("1,183 empty folders removed");
  });

  it("uses the singular form for one removed folder", () => {
    renderHook(() => useRemoveEmptyFolders());

    spies.captured.folders?.onSuccess?.({ removedCount: 1 });

    expect(spies.toastSuccess).toHaveBeenCalledWith("1 empty folder removed");
  });

  it("reports a run that removed none as information, not as an error", () => {
    renderHook(() => useRemoveEmptyFolders());

    spies.captured.folders?.onSuccess?.({ removedCount: 0 });

    expect(spies.toastInfo).toHaveBeenCalledWith(enMutations.settings.emptyFoldersNoneRemoved);
    expect(spies.toastSuccess).not.toHaveBeenCalled();
    expect(spies.toastError).not.toHaveBeenCalled();
  });

  it("toasts the fallback message on failure", () => {
    renderHook(() => useRemoveEmptyFolders());

    spies.captured.folders?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.emptyFoldersRemoveFailed);
  });
});
