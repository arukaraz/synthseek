import { keepPreviousData } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import { CITY_QUERY_MIN, CITY_SEARCH_STALE_TIME } from "./constants";

export function useCitySearch(query: string) {
  const wanted = query.trim();
  return trpc.concerts.searchCities.useQuery(
    { query: wanted },
    { enabled: wanted.length >= CITY_QUERY_MIN, staleTime: CITY_SEARCH_STALE_TIME, placeholderData: keepPreviousData }
  );
}
