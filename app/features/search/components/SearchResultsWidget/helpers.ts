import type { FilterType, MusicItem, SearchResults } from "@api/__generated__/types";
import { VALID_FILTERS } from "../../constants";

export function getFlatResults(response: SearchResults | undefined): MusicItem[] {
  if (!response) return [];
  return [
    ...(response.tracks?.items ?? []),
    ...(response.albums?.items ?? []),
    ...(response.artists?.items ?? []),
    ...(response.playlists?.items ?? []),
  ];
}

export function getActiveFilter(filterParam: string | null, initialFilter: string): FilterType {
  const candidate = filterParam ?? initialFilter;
  return VALID_FILTERS.includes(candidate as (typeof VALID_FILTERS)[number]) ? (candidate as FilterType) : "all";
}
