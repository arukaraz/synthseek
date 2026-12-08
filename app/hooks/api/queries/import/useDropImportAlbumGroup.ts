import { keepPreviousData } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import { DROP_IMPORT_ALBUM_STALE_MS } from "./constants";

export function useDropImportAlbumGroup(batchId: string, albumId: string, enabled: boolean) {
  return trpc.import.albumGroup.useQuery(
    { batchId, albumId },
    { enabled, staleTime: DROP_IMPORT_ALBUM_STALE_MS, placeholderData: keepPreviousData }
  );
}
