import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

interface MutationOptions {
  onSuccess?: (data: {
    outcome: "changed" | "unchanged" | "busy";
    moved: number;
    albumExternalId: string | null;
  }) => void;
  onError?: (err: unknown) => void;
}

const spies = vi.hoisted(() => ({
  captured: { current: undefined as MutationOptions | undefined },
  refreshLibrary: vi.fn(),
  invalidateChanges: vi.fn(),
  invalidateOptions: vi.fn(),
  invalidateDetail: vi.fn(),
  toastSuccess: vi.fn(),
  toastWarning: vi.fn(),
  toastInfo: vi.fn(),
  errorToast: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { success: spies.toastSuccess, warning: spies.toastWarning, info: spies.toastInfo },
}));

vi.mock("@modules/errors", () => ({ errorToast: spies.errorToast }));

vi.mock("@hooks/api/queries/useLibraryFiles", () => ({
  useRefreshLibraryAfterFileJob: () => spies.refreshLibrary,
}));

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      library: {
        scan: {
          editionChanges: { invalidate: spies.invalidateChanges },
          editionOptions: { invalidate: spies.invalidateOptions },
        },
      },
      contentDetail: { albumDetail: { invalidate: spies.invalidateDetail } },
    }),
    library: {
      scan: {
        changeEdition: {
          useMutation: (options: MutationOptions) => {
            spies.captured.current = options;
            return { mutate: vi.fn(), isPending: false };
          },
        },
      },
    },
  },
}));

import { useChangeAlbumEdition } from "../useChangeAlbumEdition";

function wiredOptions(): MutationOptions {
  const options = spies.captured.current;
  if (options === undefined) throw new Error("the mutation was never wired");
  return options;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useChangeAlbumEdition", () => {
  it("announces the change and refreshes the library, the log, the options and the album page", () => {
    renderHook(() => useChangeAlbumEdition());
    wiredOptions().onSuccess?.({ outcome: "changed", moved: 3, albumExternalId: "e14" });

    expect(spies.toastSuccess).toHaveBeenCalledWith("Album edition changed");
    expect(spies.refreshLibrary).toHaveBeenCalledTimes(1);
    expect(spies.invalidateChanges).toHaveBeenCalledTimes(1);
    expect(spies.invalidateOptions).toHaveBeenCalledTimes(1);
    expect(spies.invalidateDetail).toHaveBeenCalledTimes(1);
  });

  it("warns that another job is running, and refreshes nothing, when the server is busy", () => {
    renderHook(() => useChangeAlbumEdition());
    wiredOptions().onSuccess?.({ outcome: "busy", moved: 0, albumExternalId: null });

    expect(spies.toastWarning).toHaveBeenCalledWith("Another library job is running. Try again when it finishes.");
    expect(spies.toastSuccess).not.toHaveBeenCalled();
    expect(spies.refreshLibrary).not.toHaveBeenCalled();
    expect(spies.invalidateChanges).not.toHaveBeenCalled();
  });

  it("says nothing moved, and refreshes nothing, when that edition already has the songs", () => {
    renderHook(() => useChangeAlbumEdition());
    wiredOptions().onSuccess?.({ outcome: "unchanged", moved: 0, albumExternalId: null });

    expect(spies.toastInfo).toHaveBeenCalledWith("Nothing moved: that edition already has these songs");
    expect(spies.toastSuccess).not.toHaveBeenCalled();
    expect(spies.refreshLibrary).not.toHaveBeenCalled();
  });

  it("hands a failure to the shared error toast", () => {
    renderHook(() => useChangeAlbumEdition());
    const error = new Error("boom");
    wiredOptions().onError?.(error);

    expect(spies.errorToast).toHaveBeenCalledWith(error);
  });
});
