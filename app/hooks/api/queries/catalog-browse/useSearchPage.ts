import type { ContentType } from "@api/__generated__/types";
import { keepPreviousData } from "@tanstack/react-query";
import { trpc } from "@utils/trpc";

import { CATALOG_GC_MS, CATALOG_STALE_MS } from "./constants";

export function useSearchPage(query: string, type: ContentType, hideOwned: boolean, enabled: boolean) {
  return trpc.music.searchPage.useInfiniteQuery(
    { q: query, type, hideOwned },
    {
      enabled: enabled && query.trim().length > 0,
      initialCursor: 0,
      getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
      placeholderData: keepPreviousData,
      staleTime: CATALOG_STALE_MS,
      gcTime: CATALOG_GC_MS,
      retry: false,
    }
  );
}
