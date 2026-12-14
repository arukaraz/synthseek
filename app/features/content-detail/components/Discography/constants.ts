import type { ParseKeys } from "i18next";

import type { DiscographyDirection, DiscographyFilter, DiscographyRecordType, DiscographySort } from "./types";

export const RECORD_TYPE_ORDER: DiscographyRecordType[] = ["album", "ep", "single", "live", "compilation"];

export const RECORD_TYPE_LABEL_KEY: Record<DiscographyRecordType, ParseKeys<"contentDetail">> = {
  album: "recordType.album",
  ep: "recordType.ep",
  single: "recordType.single",
  live: "recordType.live",
  compilation: "recordType.compilation",
};

export const RECORD_TYPE_SINGULAR_KEY: Record<DiscographyRecordType, ParseKeys<"contentDetail">> = {
  album: "recordTypeSingular.album",
  ep: "recordTypeSingular.ep",
  single: "recordTypeSingular.single",
  live: "recordTypeSingular.live",
  compilation: "recordTypeSingular.compilation",
};

export const RECORD_TYPE_COUNT_KEY: Record<DiscographyRecordType, ParseKeys<"contentDetail">> = {
  album: "discography.count.album",
  ep: "discography.count.ep",
  single: "discography.count.single",
  live: "discography.count.live",
  compilation: "discography.count.compilation",
};

export const DISCOGRAPHY_FILTERS: readonly DiscographyFilter[] = ["all", "inLibrary", "complete", "partial", "missing"];

export const DISCOGRAPHY_FILTER_LABEL_KEY: Record<DiscographyFilter, ParseKeys<"contentDetail">> = {
  all: "discography.filter.all",
  inLibrary: "discography.filter.inLibrary",
  complete: "discography.filter.complete",
  partial: "discography.filter.partial",
  missing: "discography.filter.missing",
};

export const DISCOGRAPHY_EMPTY_KEY: Record<Exclude<DiscographyFilter, "all">, ParseKeys<"contentDetail">> = {
  inLibrary: "discography.empty.inLibrary",
  complete: "discography.empty.complete",
  partial: "discography.empty.partial",
  missing: "discography.empty.missing",
};

export const DISCOGRAPHY_SORTS: readonly DiscographySort[] = ["have", "date", "name", "popularity"];

export const DISCOGRAPHY_SORT_LABEL_KEY: Record<DiscographySort, ParseKeys<"contentDetail">> = {
  have: "discography.sort.have",
  date: "discography.sort.date",
  name: "sort.name",
  popularity: "discography.sort.popularity",
};

export const DISCOGRAPHY_SORT_DEFAULT_DIRECTION: Record<DiscographySort, DiscographyDirection> = {
  have: "desc",
  date: "desc",
  name: "asc",
  popularity: "desc",
};

export const DISCOGRAPHY_DEFAULT_FILTER: DiscographyFilter = "all";

export const DISCOGRAPHY_DEFAULT_SORT: DiscographySort = "date";

export const DISCOGRAPHY_FILTER_STORAGE_KEY = "synthseek.discography.filter";

export const DISCOGRAPHY_SORT_STORAGE_KEY = "synthseek.discography.sort";

export const DISCOGRAPHY_DIRECTION_STORAGE_KEY = "synthseek.discography.direction";
