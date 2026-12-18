import { skipToken } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import type { EditionChangeFilter, EditionChangesResult } from "./library/types";

export function useAlbumEditionOptions(albumId: string | null) {
  return trpc.library.scan.editionOptions.useQuery(albumId === null ? skipToken : { albumId }, {
    staleTime: 0,
    retry: false,
  });
}

export function useEditionChanges(filter: EditionChangeFilter): EditionChangesResult {
  const query = trpc.library.scan.editionChanges.useInfiniteQuery(
    { filter },
    { getNextPageParam: (page) => page.next, staleTime: 30 * 1000 }
  );
  return {
    changes: query.data?.pages.flatMap((page) => page.items) ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    isFetchNextPageError: query.isFetchNextPageError,
    fetchNextPage: () => void query.fetchNextPage(),
  };
}
