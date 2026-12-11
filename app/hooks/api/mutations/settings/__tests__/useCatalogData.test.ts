import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enMutations from "@modules/i18n/messages/en/mutations.json";

interface MutationOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (err: unknown) => void;
}

const spies = vi.hoisted(() => ({
  captured: {} as { clear?: MutationOptions },
  invalidateCatalog: vi.fn(),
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
          catalogData: { invalidate: spies.invalidateCatalog },
          usage: { invalidate: spies.invalidateUsage },
        },
      },
    }),
    settings: {
      disk: {
        clearCatalogData: {
          useMutation: (options: MutationOptions) => {
            spies.captured.clear = options;
            return { mutate: vi.fn(), isPending: false };
          },
        },
      },
    },
  },
}));

import { useClearCatalogData } from "../useCatalogData";

describe("useClearCatalogData", () => {
  beforeEach(() => {
    spies.captured.clear = undefined;
    vi.clearAllMocks();
  });

  it("refreshes the catalog figures and the disk use, then toasts the removed count", () => {
    renderHook(() => useClearCatalogData());

    spies.captured.clear?.onSuccess?.({ removedEntries: 12 });

    expect(spies.invalidateCatalog).toHaveBeenCalledTimes(1);
    expect(spies.invalidateUsage).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith("Catalog data cleared, 12 answers removed");
  });

  it("uses the singular form for one removed answer", () => {
    renderHook(() => useClearCatalogData());

    spies.captured.clear?.onSuccess?.({ removedEntries: 1 });

    expect(spies.toastSuccess).toHaveBeenCalledWith("Catalog data cleared, 1 answer removed");
  });

  it("toasts the fallback message on failure", () => {
    renderHook(() => useClearCatalogData());

    spies.captured.clear?.onError?.(new Error("boom"));

    expect(spies.toastError).toHaveBeenCalledWith(enMutations.settings.catalogClearFailed);
  });
});
