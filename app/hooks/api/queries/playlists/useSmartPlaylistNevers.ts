import { trpc } from "@utils/trpc";

export function useSmartPlaylistNevers(playlistIds: readonly string[]) {
  return trpc.useQueries((t) => playlistIds.map((playlistId) => t.contentDetail.playlistDetail({ playlistId })));
}
