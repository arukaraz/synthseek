import { keepPreviousData } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import { DROP_IMPORT_CANDIDATES_STALE_MS } from "./constants";

export function useDropImportSongCandidates(fileId: string, query: string, enabled: boolean) {
  return trpc.import.songCandidates.useQuery(
    { fileId, query },
    { enabled, staleTime: DROP_IMPORT_CANDIDATES_STALE_MS, placeholderData: keepPreviousData }
  );
}
