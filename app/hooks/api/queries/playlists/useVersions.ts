import { skipToken } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

export function usePlaylistVersions(playlistId: string, enabled: boolean) {
  return trpc.playlists.versions.useQuery(enabled ? { playlistId } : skipToken);
}

export function usePlaylistVersionTracks(playlistId: string, version: number | null) {
  return trpc.playlists.versionTracks.useQuery(version === null ? skipToken : { playlistId, version });
}
