import { ContentType } from "@api/__generated__/types";

import type { FilterTab } from "./components/Results/types";

export const VALID_FILTERS = ["all", ...ContentType.options] as const;

export const SEARCH_PAGE_TABS: FilterTab[] = [
  { value: "all", labelKey: "results.filters.all" },
  { value: ContentType.enum.track, labelKey: "results.filters.track" },
  { value: ContentType.enum.artist, labelKey: "results.filters.artist" },
  { value: ContentType.enum.album, labelKey: "results.filters.album" },
  { value: ContentType.enum.playlist, labelKey: "results.filters.playlist" },
];
