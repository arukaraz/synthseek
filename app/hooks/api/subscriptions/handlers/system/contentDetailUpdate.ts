import type { ContentDetailUpdatePayload } from "@api/__generated__/types";
import type { trpc } from "@utils/trpc";

type TrpcUtils = ReturnType<typeof trpc.useUtils>;

type ContentDetailUtils = {
  contentDetail: {
    albumPurchaseLinks: Pick<TrpcUtils["contentDetail"]["albumPurchaseLinks"], "invalidate">;
    artistSupportLinks: Pick<TrpcUtils["contentDetail"]["artistSupportLinks"], "invalidate">;
    artistDiscography: Pick<TrpcUtils["contentDetail"]["artistDiscography"], "invalidate">;
  };
};

export function handleContentDetailUpdate(event: ContentDetailUpdatePayload, utils: ContentDetailUtils): void {
  const { section } = event;
  switch (section.kind) {
    case "albumPurchaseLinks":
      void utils.contentDetail.albumPurchaseLinks.invalidate({ catalogAlbumId: section.catalogAlbumId });
      return;
    case "artistSupportLinks":
      void utils.contentDetail.artistSupportLinks.invalidate({
        catalogArtistId: section.catalogArtistId,
        artistName: section.artistName,
      });
      return;
    case "artistDiscography":
      void utils.contentDetail.artistDiscography.invalidate({
        catalogArtistId: section.catalogArtistId,
        artistName: section.artistName,
      });
      return;
  }
}
