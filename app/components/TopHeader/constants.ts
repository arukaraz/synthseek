import type { ContentType, FilterType } from "@api/__generated__/types";
import type { LIBRARY_BASE_PARAMS } from "@features/library/constants";
import type { LibraryView } from "@features/library/types";
import { SortField, type REQUESTS_URL_PARAMS } from "@features/requests/types";
import { FILTER_TABS } from "@features/search/components/Results/constants";

import type { OmniDestinationEntry } from "./types";

export const OMNI_DESTINATIONS: Partial<Record<string, OmniDestinationEntry>> = {
  "/requests": { destination: "requests", hint: "header.omni.goRequests" },
  "/library": { destination: "library", hint: "header.omni.goLibrary" },
};

export const OMNI_LIBRARY_PARAMS = { tab: "tab", query: "q" } as const satisfies Record<
  string,
  keyof typeof LIBRARY_BASE_PARAMS
>;

export const OMNI_REQUESTS_PARAMS = { query: "q", sort: "sort" } as const satisfies Record<
  string,
  keyof typeof REQUESTS_URL_PARAMS
>;

export const OMNI_LIBRARY_TABS: Record<ContentType, LibraryView> = {
  track: "tracks",
  album: "albums",
  playlist: "playlists",
  artist: "artists",
};

export const OMNI_REQUEST_SORTS: Record<ContentType, SortField | null> = {
  track: null,
  album: SortField.ALBUM,
  playlist: SortField.PLAYLIST,
  artist: SortField.ARTIST,
};

export const OMNI_SCOPES: readonly FilterType[] = FILTER_TABS.map((tab) => tab.value);

export const OMNI_RESULT_LIMIT = 6;

export const OMNI_DEBOUNCE_MS = 250;

export const OMNI_LIST_ID = "omni-search-options";

export const OMNI_PANEL_EDGE_PX = 16;
