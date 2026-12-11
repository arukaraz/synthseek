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
    invalidateStatus: vi.fn(),
    invalidateTail: vi.fn(),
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
      settings: { get: { invalidate: spies.invalidateSettings } },
      logs: {
        status: { invalidate: spies.invalidateStatus },
        tail: { invalidate: spies.invalidateTail },
      },
    }),
    logs: {
      clear: {
        useMutation: (options: MutationOptions) => {
          spies.captured.clear = options;
          return { mutate: vi.fn(), isPending: false };
        },
      },
    },
    settings: {
      updateSystemLogMaxSize: {
        useMutation: (options: MutationOptions) => {
          spies.captured.save = options;
          return { mutateAsync: vi.fn(), isPending: false };
        },
      },
    },
  },
}));

import { useClearLogs, useUpdateLogMaxSize } from "../useLogConfiguration";

describe("useClearLogs", () => {
  beforeEach(() => {
    spies.captured.clear = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the status and the viewer, then toasts", () => {
    renderHook(() => useClearLogs());

    spies.captured.clear?.onSuccess?.({ freedBytes: 10 });

    expect(spies.invalidateStatus).toHaveBeenCalledTimes(1);
    expect(spies.invalidateTail).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith(enMutations.settings.logsCleared);
  });

  it("toasts the fallback message on failure", () => {
    renderHook(() => useClearLogs());

    spies.captured.clear?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.logsClearFailed);
  });
});

describe("useUpdateLogMaxSize", () => {
  beforeEach(() => {
    spies.captured.save = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the settings and the status, then toasts", () => {
    renderHook(() => useUpdateLogMaxSize());

    spies.captured.save?.onSuccess?.({ ok: true });

    expect(spies.invalidateSettings).toHaveBeenCalledTimes(1);
    expect(spies.invalidateStatus).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith(enMutations.settings.logLimitSaved);
  });

  it("toasts the fallback message on failure", () => {
    renderHook(() => useUpdateLogMaxSize());

    spies.captured.save?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.logLimitFailed);
  });
});
