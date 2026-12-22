import { trpc } from "@utils/trpc";
import { getQueryKey } from "@trpc/react-query";
import { type InfiniteData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useRef } from "react";

import { LIBRARY_BATCH_LIMIT, LIBRARY_BATCH_LIMIT_MAX, LIBRARY_GC_TIME, LIBRARY_STALE_TIME } from "./constants";
import { batchLimitThrough, cachedPageSize, getNextOffset, loadedCount } from "./helpers";
import type { LibraryArtistsInfiniteResult, LibraryArtistsQuery, LibraryArtistsResult } from "./types";

export function useLibraryArtists(input: LibraryArtistsQuery, enabled: boolean): LibraryArtistsInfiniteResult {
  const utils = trpc.useUtils();
  const queryClient = useQueryClient();
  const throughRef = useRef(0);
  const loadingRef = useRef<Promise<void> | null>(null);
  const queryKey = getQueryKey(trpc.library.getArtists, input, "infinite");

  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) =>
      utils.library.getArtists.fetch({
        ...input,
        offset: pageParam,
        limit:
          cachedPageSize(queryClient.getQueryData<InfiniteData<LibraryArtistsResult, number>>(queryKey), pageParam) ??
          batchLimitThrough(pageParam, throughRef.current, LIBRARY_BATCH_LIMIT, LIBRARY_BATCH_LIMIT_MAX),
      }),
    initialPageParam: 0,
    getNextPageParam: getNextOffset,
    enabled,
    staleTime: LIBRARY_STALE_TIME,
    gcTime: LIBRARY_GC_TIME,
  });

  const items = useMemo(() => query.data?.pages.flatMap((page) => page.items), [query.data?.pages]);
  const loaded = loadedCount(query.data?.pages);
  const { hasNextPage, fetchNextPage } = query;

  const loadThrough = useCallback(
    (offset: number) => {
      throughRef.current = offset;
      if (loadingRef.current) return loadingRef.current;
      const load = (async () => {
        let count = loaded;
        let more = hasNextPage;
        while (more && count <= throughRef.current) {
          const next = await fetchNextPage();
          if (next.isError) return;
          count = loadedCount(next.data?.pages);
          more = next.hasNextPage;
        }
      })().finally(() => {
        throughRef.current = 0;
        loadingRef.current = null;
      });
      loadingRef.current = load;
      return load;
    },
    [loaded, hasNextPage, fetchNextPage]
  );

  return {
    items,
    total: query.data?.pages[0]?.total ?? 0,
    facets: query.data?.pages[0]?.facets ?? {},
    letterIndex: query.data?.pages[0]?.letterIndex ?? [],
    loadThrough,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
