import { skipToken, useQueryClient } from "@tanstack/react-query";
import type { inferRouterInputs } from "@trpc/server";
import { useCallback } from "react";

import type { AppRouter } from "@api/__generated__/types";
import { trpc } from "@utils/trpc";

import { invalidateRequestListNow } from "../subscriptions/shared/requestListInvalidation";

const WATCH_REFETCH_MS = 8000;

type LibraryFilesInputs = inferRouterInputs<AppRouter>["library"]["files"];
type MovePreviewInput = LibraryFilesInputs["previewMove"];
type DeletePreviewInput = LibraryFilesInputs["previewDelete"];

export function useLibraryMovePreview(input: MovePreviewInput | null) {
  return trpc.library.files.previewMove.useQuery(input ?? skipToken, { staleTime: 0 });
}

export function useLibraryDeletePreview(selection: DeletePreviewInput["selection"] | null) {
  return trpc.library.files.previewDelete.useQuery(selection === null ? skipToken : { selection }, { staleTime: 0 });
}

export function useLibraryFilesStatus(enabled: boolean, watching: boolean) {
  return trpc.library.files.status.useQuery(undefined, {
    enabled,
    staleTime: 0,
    refetchInterval: (query) => (watching || query.state.data?.running ? WATCH_REFETCH_MS : false),
  });
}

export function useRefreshLibraryAfterFileJob() {
  const utils = trpc.useUtils();
  const queryClient = useQueryClient();
  return useCallback(() => {
    invalidateRequestListNow({ utils, queryClient });
    void utils.contentDetail.albumDetail.invalidate();
    void utils.contentDetail.artistTopTracks.invalidate();
    void utils.contentDetail.playlistDetail.invalidate();
    void utils.library.getTracks.invalidate();
    void utils.library.getAlbums.invalidate();
    void utils.library.getArtists.invalidate();
    void utils.library.getPlaylists.invalidate();
    void utils.library.getCounts.invalidate();
    void utils.library.paths.list.invalidate();
  }, [utils, queryClient]);
}
