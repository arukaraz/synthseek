import { useQuery } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import { LIBRARY_BATCH_LIMIT } from "../library/constants";

export function useNeverTrackLabels(trackIds: readonly string[]) {
  return trpc.library.getPlayableTracks.useQuery(
    { kind: "tracks", trackIds: [...trackIds] },
    { enabled: trackIds.length > 0 }
  );
}

export function useNeverAlbumLabels(albumIds: readonly string[]) {
  const utils = trpc.useUtils();

  return useQuery({
    queryKey: ["neverAlbumLabels", [...albumIds].sort()],
    enabled: albumIds.length > 0,
    queryFn: async () => {
      const wanted = new Set(albumIds);
      const found = new Map<string, { name: string; artist: string }>();
      for (let offset = 0; found.size < wanted.size; offset += LIBRARY_BATCH_LIMIT) {
        const page = await utils.library.getAlbums.fetch({ offset, limit: LIBRARY_BATCH_LIMIT });
        for (const album of page.items) {
          if (wanted.has(album.id)) found.set(album.id, { name: album.name, artist: album.artist });
        }
        if (page.items.length === 0 || offset + page.items.length >= page.total) break;
      }
      return Object.fromEntries(found);
    },
  });
}
