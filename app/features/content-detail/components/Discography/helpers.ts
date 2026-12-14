import { matchesTerms, searchTerms } from "@utils/search";
import type { TFunction } from "i18next";

import { formatStat, isFullyInLibrary } from "../../helpers";
import { DISCOGRAPHY_FILTERS, DISCOGRAPHY_SORTS, RECORD_TYPE_ORDER, RECORD_TYPE_SINGULAR_KEY } from "./constants";
import type {
  DiscographyAlbum,
  DiscographyDirection,
  DiscographyFilter,
  DiscographyGroup,
  DiscographyRecordType,
  DiscographySort,
  DiscographyView,
} from "./types";

export function orderedGroups(groups: DiscographyGroup[]): DiscographyGroup[] {
  return [...groups]
    .filter((group) => group.albums.length > 0)
    .sort((a, b) => RECORD_TYPE_ORDER.indexOf(a.recordType) - RECORD_TYPE_ORDER.indexOf(b.recordType));
}

export function releaseMeta(
  t: TFunction<"contentDetail">,
  year: number | null,
  recordType: DiscographyRecordType
): string {
  const type = t(RECORD_TYPE_SINGULAR_KEY[recordType]);
  return year === null ? type : t("releaseMeta", { year, type });
}

export function albumMeta(
  t: TFunction<"contentDetail">,
  sort: DiscographySort,
  album: { releaseYear: number | null; fans: number | null },
  recordType: DiscographyRecordType
): string {
  if (sort !== "popularity" || album.fans === null) return releaseMeta(t, album.releaseYear, recordType);
  const type = `${formatStat(album.fans)} ${t("stats.fansUnit")}`;
  return album.releaseYear === null ? type : t("releaseMeta", { year: album.releaseYear, type });
}

export function searchDiscography(
  groups: DiscographyGroup[],
  query: string,
  typeLabel: (recordType: DiscographyRecordType) => string
): DiscographyAlbum[] {
  const terms = searchTerms(query);
  return groups.flatMap((group) =>
    group.albums.filter((album) =>
      matchesTerms(terms, [album.title, album.releaseDate?.slice(0, 4), typeLabel(group.recordType)])
    )
  );
}

export function isDiscographyFilter(raw: string): raw is DiscographyFilter {
  return DISCOGRAPHY_FILTERS.some((filter) => filter === raw);
}

export function isDiscographySort(raw: string): raw is DiscographySort {
  return DISCOGRAPHY_SORTS.some((sort) => sort === raw);
}

export function isDiscographyDirection(raw: string): raw is DiscographyDirection {
  return raw === "asc" || raw === "desc";
}

const owned = (album: DiscographyAlbum) => album.libraryTrackCount > 0;

const FILTER_TEST: Record<DiscographyFilter, (album: DiscographyAlbum) => boolean> = {
  all: () => true,
  inLibrary: owned,
  complete: isFullyInLibrary,
  partial: (album) => owned(album) && !isFullyInLibrary(album),
  missing: (album) => !owned(album),
};

export function filterDiscography(albums: DiscographyAlbum[], filter: DiscographyFilter): DiscographyAlbum[] {
  return albums.filter(FILTER_TEST[filter]);
}

const byDateDesc = (a: DiscographyAlbum, b: DiscographyAlbum) =>
  (b.releaseDate ?? "").localeCompare(a.releaseDate ?? "");

function tracksYouHave(sign: number) {
  return (a: DiscographyAlbum, b: DiscographyAlbum) => {
    if (owned(a) !== owned(b)) return owned(a) ? -1 : 1;
    if (!owned(a)) return byDateDesc(a, b);
    if (isFullyInLibrary(a) !== isFullyInLibrary(b)) return isFullyInLibrary(a) ? -1 : 1;
    return sign * (a.libraryTrackCount - b.libraryTrackCount) || byDateDesc(a, b);
  };
}

export function sortDiscography(albums: DiscographyAlbum[], view: Omit<DiscographyView, "filter">): DiscographyAlbum[] {
  const sign = view.direction === "asc" ? 1 : -1;
  const compare: Record<DiscographySort, (a: DiscographyAlbum, b: DiscographyAlbum) => number> = {
    have: tracksYouHave(sign),
    date: (a, b) => sign * (a.releaseDate ?? "").localeCompare(b.releaseDate ?? "") || a.title.localeCompare(b.title),
    name: (a, b) => sign * a.title.localeCompare(b.title),
    popularity: (a, b) => {
      if (a.fans === null || b.fans === null)
        return Number(a.fans === null) - Number(b.fans === null) || byDateDesc(a, b);
      return sign * (a.fans - b.fans) || byDateDesc(a, b);
    },
  };
  return [...albums].sort(compare[view.sort]);
}
