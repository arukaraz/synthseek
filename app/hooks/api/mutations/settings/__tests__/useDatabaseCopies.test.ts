import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enMutations from "@modules/i18n/messages/en/mutations.json";

interface MutationOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (err: unknown) => void;
}

const spies = vi.hoisted(() => {
  const captured: { save?: MutationOptions } = {};
  return {
    captured,
    invalidateSettings: vi.fn(),
    invalidateDatabase: vi.fn(),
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
          database: { invalidate: spies.invalidateDatabase },
          usage: { invalidate: spies.invalidateUsage },
        },
      },
    }),
    settings: {
      updateSystemDatabaseCopiesKept: {
        useMutation: (options: MutationOptions) => {
          spies.captured.save = options;
          return { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false };
        },
      },
    },
  },
}));

import { useUpdateDatabaseCopiesKept } from "../useDatabaseCopies";

describe("useUpdateDatabaseCopiesKept", () => {
  beforeEach(() => {
    spies.captured.save = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the settings, the database figures and the disk use", () => {
    renderHook(() => useUpdateDatabaseCopiesKept());

    spies.captured.save?.onSuccess?.({ ok: true, removedCopies: 0, failedCopies: 0 });

    expect(spies.invalidateSettings).toHaveBeenCalledTimes(1);
    expect(spies.invalidateDatabase).toHaveBeenCalledTimes(1);
    expect(spies.invalidateUsage).toHaveBeenCalledTimes(1);
  });

  it("says the number was saved when no copy had to go", () => {
    renderHook(() => useUpdateDatabaseCopiesKept());

    spies.captured.save?.onSuccess?.({ ok: true, removedCopies: 0, failedCopies: 0 });

    expect(spies.toastSuccess).toHaveBeenCalledWith(enMutations.settings.databaseCopiesKeptSaved);
  });

  it("says how many copies the save deleted", () => {
    renderHook(() => useUpdateDatabaseCopiesKept());

    spies.captured.save?.onSuccess?.({ ok: true, removedCopies: 6, failedCopies: 0 });

    expect(spies.toastSuccess).toHaveBeenCalledWith("Saved, the 6 oldest copies were deleted");
  });

  it("uses the singular when the save deleted one copy", () => {
    renderHook(() => useUpdateDatabaseCopiesKept());

    spies.captured.save?.onSuccess?.({ ok: true, removedCopies: 1, failedCopies: 0 });

    expect(spies.toastSuccess).toHaveBeenCalledWith("Saved, the oldest copy was deleted");
  });

  it("warns, in place of the success, when some copies could not be deleted, and still refreshes the figures", () => {
    renderHook(() => useUpdateDatabaseCopiesKept());

    spies.captured.save?.onSuccess?.({ ok: true, removedCopies: 5, failedCopies: 2 });

    expect(spies.toastWarning).toHaveBeenCalledWith(
      "Saved, but 2 copies could not be deleted. The server log says why."
    );
    expect(spies.toastSuccess).not.toHaveBeenCalled();
    expect(spies.invalidateDatabase).toHaveBeenCalledTimes(1);
  });

  it("uses the singular when one copy could not be deleted", () => {
    renderHook(() => useUpdateDatabaseCopiesKept());

    spies.captured.save?.onSuccess?.({ ok: true, removedCopies: 0, failedCopies: 1 });

    expect(spies.toastWarning).toHaveBeenCalledWith(
      "Saved, but one copy could not be deleted. The server log says why."
    );
  });

  it("toasts the fallback message on failure", () => {
    renderHook(() => useUpdateDatabaseCopiesKept());

    spies.captured.save?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.databaseCopiesKeptFailed);
  });
});
