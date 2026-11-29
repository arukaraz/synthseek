import type { LibrarySourceDescription } from "@hooks/api/queries/library-source/types";
import { formatTrackDuration } from "@utils/formatters";

import { COVER_TILES, HOUR_MS } from "./constants";
import type { PlaylistPreview, PreviewTrack } from "./types";

export function importsByLinkOnly(source: LibrarySourceDescription): boolean {
  return source.capabilities.connect === "none" && source.capabilities.playlistLinks.accepted;
}

export function coverTiles(tracks: readonly PreviewTrack[]): string[] {
  const images = tracks.flatMap((track) => (track.image === null ? [] : [track.image]));
  return images.length >= COVER_TILES ? images.slice(0, COVER_TILES) : images.slice(0, 1);
}

export function listedDurationMs(tracks: readonly PreviewTrack[]): number {
  return tracks.reduce((sum, track) => sum + track.durationMs, 0);
}

export function trackLength(durationMs: number): string {
  if (durationMs <= 0) return "";
  if (durationMs < HOUR_MS) return formatTrackDuration(durationMs);
  const hours = Math.floor(durationMs / HOUR_MS);
  return `${hours}:${formatTrackDuration(durationMs % HOUR_MS).padStart(5, "0")}`;
}

export function readInFull(preview: PlaylistPreview): boolean {
  return preview.unread === 0;
}

export function syncChanged(preview: PlaylistPreview, syncEnabled: boolean): boolean {
  return preview.item.imported && preview.item.syncEnabled !== syncEnabled;
}
