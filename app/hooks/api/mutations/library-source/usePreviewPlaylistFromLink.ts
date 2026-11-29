import type { ErrorMutationMeta } from "@modules/errors";
import { trpc } from "@utils/trpc";

const PREVIEW_META: ErrorMutationMeta = { silent: true };

export function usePreviewPlaylistFromLink() {
  return trpc.librarySource.provider.playlistPreviewFromLink.useMutation({
    meta: PREVIEW_META,
    trpc: { context: { skipBatch: true } },
  });
}
