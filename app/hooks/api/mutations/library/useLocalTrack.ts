"use client";

import { useCallback, useState } from "react";

import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

import { invalidateLibraryViewsNow } from "../../subscriptions/shared/libraryInvalidation";
import { postCover } from "../coverPost";

const LOCAL_COVER_UPLOAD_PATH = "/api/v1/local-covers/tracks";

type TrpcUtils = ReturnType<typeof trpc.useUtils>;

function refreshLibrary(utils: TrpcUtils): void {
  invalidateLibraryViewsNow(utils);
  void utils.library.local.invalidate();
}

function leaveLocalSongBehind(utils: TrpcUtils): void {
  invalidateLibraryViewsNow(utils);
  void utils.library.local.invalidate(undefined, { refetchType: "none" });
}

export function useLinkLocalTrack() {
  const utils = trpc.useUtils();
  return trpc.library.local.link.useMutation({
    onError: (error) => errorToast(error, "localTrack.linkFailed"),
    onSettled: (_linked, error) => (error === null ? leaveLocalSongBehind(utils) : refreshLibrary(utils)),
  });
}

export function useJoinLocalTrack() {
  const utils = trpc.useUtils();
  return trpc.library.local.join.useMutation({
    onError: (error) => errorToast(error, "localTrack.joinFailed"),
    onSettled: (_joined, error) => (error === null ? leaveLocalSongBehind(utils) : refreshLibrary(utils)),
  });
}

export function useEditLocalTags() {
  const utils = trpc.useUtils();
  return trpc.library.local.editTags.useMutation({
    onError: (error) => errorToast(error, "localTrack.tagsFailed"),
    onSettled: () => refreshLibrary(utils),
  });
}

export function useLocalCoverUpload() {
  const utils = trpc.useUtils();
  const [isUploading, setIsUploading] = useState(false);

  const upload = useCallback(
    async (trackId: string, image: File): Promise<boolean> => {
      setIsUploading(true);
      try {
        const result = await postCover(`${LOCAL_COVER_UPLOAD_PATH}/${encodeURIComponent(trackId)}`, image);
        if (!result.stored) errorToast(result.refusal, "localTrack.coverFailed");
        return result.stored;
      } finally {
        setIsUploading(false);
        refreshLibrary(utils);
      }
    },
    [utils]
  );

  return { upload, isUploading };
}
