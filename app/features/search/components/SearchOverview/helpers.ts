import { ContentType, type MusicItem, type SearchResults, type TopResultRef } from "@api/__generated__/types";
import { formatCompactCount } from "@utils/formatters";
import type { TFunction } from "i18next";

export function topItemOf(results: SearchResults, ref: TopResultRef | null): MusicItem | null {
  if (ref === null) return null;
  const pool: MusicItem[] = [
    ...(results.artists?.items ?? []),
    ...(results.tracks?.items ?? []),
    ...(results.albums?.items ?? []),
    ...(results.playlists?.items ?? []),
  ];
  return pool.find((item) => item.type === ref.type && item.id === ref.id) ?? null;
}

export function withoutTop<T extends MusicItem>(items: T[], top: MusicItem | null): T[] {
  return top === null ? items : items.filter((item) => item.type !== top.type || item.id !== top.id);
}

export function hasAnyResult(results: SearchResults): boolean {
  return [results.tracks, results.albums, results.artists, results.playlists].some(
    (page) => (page?.items.length ?? 0) > 0
  );
}

export function topNameOf(item: MusicItem): string {
  return item.type === ContentType.enum.track ? item.title : item.name;
}

export function topCoverOf(item: MusicItem): string | null {
  if (item.type === ContentType.enum.track) return item.album.images[0]?.url ?? item.images[0]?.url ?? null;
  return item.images[0]?.url ?? null;
}

export function topLineOf(item: MusicItem, t: TFunction<"search">): string {
  switch (item.type) {
    case ContentType.enum.track:
      return [item.artist, item.album.name].filter(Boolean).join(" · ");
    case ContentType.enum.album:
      return [item.artist, item.release_date.slice(0, 4)].filter(Boolean).join(" · ");
    case ContentType.enum.artist:
      return item.followers === null
        ? ""
        : t("browser.followers", { count: item.followers, value: formatCompactCount(item.followers) });
    case ContentType.enum.playlist:
      return t("browser.trackCount", { count: item.total_tracks });
  }
}
