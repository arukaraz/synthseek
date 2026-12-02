import { keepPreviousData } from "@tanstack/react-query";
import { trpc } from "@utils/trpc";

import { CATALOG_GC_MS, CATALOG_STALE_MS } from "./constants";

export function useSearchOverview(query: string, enabled: boolean) {
  return trpc.music.searchOverview.useQuery(
    { q: query },
    {
      enabled: enabled && query.trim().length > 0,
      placeholderData: keepPreviousData,
      staleTime: CATALOG_STALE_MS,
      gcTime: CATALOG_GC_MS,
      retry: false,
    }
  );
}
