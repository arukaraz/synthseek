import { describe, expect, it, vi } from "vitest";

import { useEditionChanges } from "../useAlbumEditions";

interface Options {
  getNextPageParam: (page: { next: unknown }) => unknown;
}

const useInfiniteQuery = vi.fn<(input: unknown, opts: Options) => unknown>();

vi.mock("@utils/trpc", () => ({
  trpc: {
    library: {
      scan: {
        editionChanges: {
          useInfiniteQuery: (input: unknown, opts: Options) => useInfiniteQuery(input, opts),
        },
      },
    },
  },
}));

describe("useEditionChanges", () => {
  it("asks the server for the kind picked and pages on with the cursor each page returns", () => {
    useInfiniteQuery.mockReturnValue({ data: undefined });

    useEditionChanges("automatic");

    const [input, options] = useInfiniteQuery.mock.calls[0];
    expect(input).toEqual({ filter: "automatic" });
    const cursor = { at: new Date("2026-12-18T00:00:00Z"), id: "c9" };
    expect(options.getNextPageParam({ next: cursor })).toBe(cursor);
    expect(options.getNextPageParam({ next: null })).toBeNull();
  });

  it("lists the changes of every page loaded, in order", () => {
    const fetchNextPage = vi.fn();
    useInfiniteQuery.mockReturnValue({
      data: { pages: [{ items: [{ id: "a" }, { id: "b" }] }, { items: [{ id: "c" }] }] },
      isLoading: false,
      isError: false,
      hasNextPage: true,
      isFetchingNextPage: false,
      isFetchNextPageError: true,
      fetchNextPage,
    });

    const result = useEditionChanges("all");
    result.fetchNextPage();

    expect(result.changes.map((change) => change.id)).toEqual(["a", "b", "c"]);
    expect(result.hasNextPage).toBe(true);
    expect(result.isFetchNextPageError).toBe(true);
    expect(fetchNextPage).toHaveBeenCalledTimes(1);
  });
});
