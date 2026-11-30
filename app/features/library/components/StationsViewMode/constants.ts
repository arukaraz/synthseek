import type { DirectorySearchInput } from "@hooks/api/queries/internet-radio/types";
import type { LibraryFacetValue } from "@hooks/api/queries/library/types";

export const STATION_TABLE_TAGS = 3;

export const STATION_ROW_TAGS = 2;

export const STATION_TAG_FACET_LIMIT = 30;

export const STATION_EMPTY_CELL = "-";

export const NO_STATION_FACETS: Record<string, LibraryFacetValue[]> = {};

export const DIRECTORY_QUERY_MIN = 2;

export const DIRECTORY_DEBOUNCE_MS = 400;

export const DIRECTORY_RESULT_TAGS = 3;

export const ANY_COUNTRY = "any";

export const NO_DIRECTORY_INPUT: DirectorySearchInput = {};

export const STATION_ADD_TABS = ["directory", "address"] as const;
