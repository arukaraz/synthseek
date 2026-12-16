import { skipToken } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

export function useAlbumEditionOptions(albumId: string | null) {
  return trpc.library.scan.editionOptions.useQuery(albumId === null ? skipToken : { albumId }, {
    staleTime: 0,
    retry: false,
  });
}

export function useEditionChanges() {
  return trpc.library.scan.editionChanges.useQuery(undefined, { staleTime: 30 * 1000 });
}
