import { keepPreviousData } from "@tanstack/react-query";
import { trpc } from "@utils/trpc";

import { CATALOG_GC_MS, CATALOG_STALE_MS } from "./constants";

export function useGenrePage(genreId: string, hideOwned: boolean) {
  return trpc.music.getGenrePage.useQuery(
    { genreId, hideOwned },
    {
      enabled: genreId.length > 0,
      placeholderData: keepPreviousData,
      staleTime: CATALOG_STALE_MS,
      gcTime: CATALOG_GC_MS,
      retry: false,
    }
  );
}
