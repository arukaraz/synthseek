"use client";

import { useCallback, useState } from "react";

import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

import { postCover } from "../coverPost";

const COVER_UPLOAD_PATH = "/api/v1/import/covers";

export function useDropImportCoverUpload() {
  const utils = trpc.useUtils();
  const [isUploading, setIsUploading] = useState(false);

  const upload = useCallback(
    async (fileId: string, image: File): Promise<boolean> => {
      setIsUploading(true);
      try {
        const result = await postCover(`${COVER_UPLOAD_PATH}/${encodeURIComponent(fileId)}`, image);
        if (!result.stored) errorToast(result.refusal, "dropImport.coverFailed");
        return result.stored;
      } finally {
        setIsUploading(false);
        void utils.import.getBatch.invalidate();
      }
    },
    [utils]
  );

  return { upload, isUploading };
}
