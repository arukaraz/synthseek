import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enMutations from "@modules/i18n/messages/en/mutations.json";

interface MutationOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (err: unknown) => void;
}

const spies = vi.hoisted(() => {
  const captured: { clear?: MutationOptions; save?: MutationOptions } = {};
  return {
    captured,
    invalidateSettings: vi.fn(),
    invalidateCovers: vi.fn(),
    invalidateUsage: vi.fn(),
    toastSuccess: vi.fn(),
    toastError: vi.fn(),
    toastInfo: vi.fn(),
    toastWarning: vi.fn(),
  };
});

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
        get: { invalidate: spies.invalidateSettings },
        disk: {
          covers: { invalidate: spies.invalidateCovers },
          usage: { invalidate: spies.invalidateUsage },
        },
      },
    }),
    settings: {
      disk: {
        clearCovers: {
          useMutation: (options: MutationOptions) => {
            spies.captured.clear = options;
            return { mutate: vi.fn(), isPending: false };
          },
        },
      },
      updateSystemArtworkCacheMaxSize: {
        useMutation: (options: MutationOptions) => {
          spies.captured.save = options;
          return { mutateAsync: vi.fn(), isPending: false };
        },
      },
    },
  },
}));

import { useClearCovers, useUpdateArtworkCacheMaxSize } from "../useCovers";

describe("useClearCovers", () => {
  beforeEach(() => {
    spies.captured.clear = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the covers and the disk use, then toasts the removed count", () => {
    renderHook(() => useClearCovers());

    spies.captured.clear?.onSuccess?.({ removedFiles: 4, freedBytes: 10 });

    expect(spies.invalidateCovers).toHaveBeenCalledTimes(1);
    expect(spies.invalidateUsage).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith("Covers cleared, 4 files removed");
  });

  it("writes a count in the thousands with its separator, as the card beside it does", () => {
    renderHook(() => useClearCovers());

    spies.captured.clear?.onSuccess?.({ removedFiles: 3992, freedBytes: 10 });

    expect(spies.toastSuccess).toHaveBeenCalledWith("Covers cleared, 3,992 files removed");
  });

  it("uses the singular form for one removed file", () => {
    renderHook(() => useClearCovers());

    spies.captured.clear?.onSuccess?.({ removedFiles: 1, freedBytes: 10 });

    expect(spies.toastSuccess).toHaveBeenCalledWith("Covers cleared, 1 file removed");
  });

  it("toasts the fallback message on failure", () => {
    renderHook(() => useClearCovers());

    spies.captured.clear?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.coversClearFailed);
  });
});

describe("useUpdateArtworkCacheMaxSize", () => {
  beforeEach(() => {
    spies.captured.save = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the settings, the covers and the disk use, then toasts", () => {
    renderHook(() => useUpdateArtworkCacheMaxSize());

    spies.captured.save?.onSuccess?.({ ok: true });

    expect(spies.invalidateSettings).toHaveBeenCalledTimes(1);
    expect(spies.invalidateCovers).toHaveBeenCalledTimes(1);
    expect(spies.invalidateUsage).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith(enMutations.settings.coversLimitSaved);
  });

  it("toasts the fallback message on failure", () => {
    renderHook(() => useUpdateArtworkCacheMaxSize());

    spies.captured.save?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.coversLimitFailed);
  });
});
