import { keepPreviousData, skipToken } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import type { SmartSetInput } from "./types";

export function useSmartPreview(playlistId: string | null, set: SmartSetInput | null) {
  return trpc.playlists.previewSmartSet.useQuery(set ? { playlistId, set } : skipToken, {
    placeholderData: keepPreviousData,
    retry: false,
  });
}
