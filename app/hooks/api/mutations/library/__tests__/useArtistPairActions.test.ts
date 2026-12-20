import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

interface MutationOptions {
  onSuccess?: (data: { kind: "done" | "stale" }) => void;
  onError?: (err: unknown) => void;
}

const spies = vi.hoisted(() => {
  const captured: Record<string, MutationOptions | undefined> = {};
  return {
    captured,
    invalidatePairs: vi.fn(),
    invalidateLibrary: vi.fn(),
    invalidateCounts: vi.fn(),
    errorToast: vi.fn(),
    toastSuccess: vi.fn(),
    toastInfo: vi.fn(),
  };
});

vi.mock("sonner", () => ({ toast: { success: spies.toastSuccess, info: spies.toastInfo } }));

vi.mock("@modules/errors", () => ({ errorToast: spies.errorToast }));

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
      maintenance: { counts: { invalidate: spies.invalidateCounts } },
      library: {
        invalidate: spies.invalidateLibrary,
        scan: { artistPairs: { list: { invalidate: spies.invalidatePairs } } },
      },
    }),
    library: { scan: { artistPairs: { merge: procedure("merge"), keepApart: procedure("keepApart") } } },
  },
}));

import { useKeepArtistPairApart, useMergeArtistPair } from "../useArtistPairActions";

function options(name: "merge" | "keepApart"): MutationOptions {
  const captured = spies.captured[name];
  if (captured === undefined) throw new Error(`${name} was never wired`);
  return captured;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useMergeArtistPair", () => {
  it("refreshes the pairs and every library view once the artists are joined", () => {
    renderHook(() => useMergeArtistPair());

    options("merge").onSuccess?.({ kind: "done" });

    expect(spies.invalidatePairs).toHaveBeenCalledTimes(1);
    expect(spies.invalidateCounts).toHaveBeenCalledTimes(1);
    expect(spies.invalidateLibrary).toHaveBeenCalledTimes(1);
    expect(spies.toastSuccess).toHaveBeenCalledWith("Joined the two artists");
    expect(spies.toastInfo).not.toHaveBeenCalled();
  });

  it("refreshes only the pairs and says so when the pair had already changed", () => {
    renderHook(() => useMergeArtistPair());

    options("merge").onSuccess?.({ kind: "stale" });

    expect(spies.invalidatePairs).toHaveBeenCalledTimes(1);
    expect(spies.invalidateLibrary).not.toHaveBeenCalled();
    expect(spies.toastInfo).toHaveBeenCalledWith("That pair had already changed, the list is up to date now");
    expect(spies.toastSuccess).not.toHaveBeenCalled();
  });

  it("reports a failure", () => {
    renderHook(() => useMergeArtistPair());
    const error = new Error("boom");

    options("merge").onError?.(error);

    expect(spies.errorToast).toHaveBeenCalledWith(error, "artistPairs.mergeFailed");
  });
});

describe("useKeepArtistPairApart", () => {
  it("refreshes the pairs and leaves the library alone once they are kept apart", () => {
    renderHook(() => useKeepArtistPairApart());

    options("keepApart").onSuccess?.({ kind: "done" });

    expect(spies.invalidatePairs).toHaveBeenCalledTimes(1);
    expect(spies.invalidateCounts).toHaveBeenCalledTimes(1);
    expect(spies.invalidateLibrary).not.toHaveBeenCalled();
    expect(spies.toastSuccess).toHaveBeenCalledWith("Kept them apart");
  });

  it("says so when the pair had already changed", () => {
    renderHook(() => useKeepArtistPairApart());

    options("keepApart").onSuccess?.({ kind: "stale" });

    expect(spies.toastInfo).toHaveBeenCalledWith("That pair had already changed, the list is up to date now");
    expect(spies.toastSuccess).not.toHaveBeenCalled();
  });

  it("reports a failure", () => {
    renderHook(() => useKeepArtistPairApart());
    const error = new Error("boom");

    options("keepApart").onError?.(error);

    expect(spies.errorToast).toHaveBeenCalledWith(error, "artistPairs.keepApartFailed");
  });
});
