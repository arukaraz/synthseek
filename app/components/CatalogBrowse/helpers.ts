import { ContentType, type AlbumLibraryState, type MusicTrack, type TrackLibraryState } from "@api/__generated__/types";
import type { TFunction } from "i18next";

import { REQUESTABLE_AGAIN } from "./constants";
import type { CatalogTileItem } from "./types";

export function trackCoverOf(track: MusicTrack): string | null {
  return track.album.images[0]?.url ?? track.images[0]?.url ?? null;
}

export function tileCoverOf(item: CatalogTileItem): string | null {
  return item.images[0]?.url ?? null;
}

export function tileLineOf(item: CatalogTileItem, t: TFunction<"components">): string {
  switch (item.type) {
    case ContentType.enum.album:
      return [item.artist, item.release_date.slice(0, 4)].filter(Boolean).join(" · ");
    case ContentType.enum.artist:
      return t("catalogBrowse.artist");
    case ContentType.enum.playlist:
      return t("catalogBrowse.playlistLine", { owner: item.owner.name, count: item.total_tracks });
  }
}

export function albumStateOf(
  item: CatalogTileItem,
  albumStates: Record<string, AlbumLibraryState>
): AlbumLibraryState | undefined {
  return item.type === ContentType.enum.album ? albumStates[item.id] : undefined;
}

export function canRequestTrack(state: TrackLibraryState | undefined): boolean {
  return !state?.status || REQUESTABLE_AGAIN.includes(state.status);
}
