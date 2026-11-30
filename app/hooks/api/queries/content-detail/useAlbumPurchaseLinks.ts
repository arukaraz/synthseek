import { trpc } from "@utils/trpc";

import { CONTENT_DETAIL_GC_TIME, PURCHASE_LINKS_STALE_TIME } from "./constants";
import { purchaseLinksRefetchInterval } from "./helpers";

interface UseAlbumPurchaseLinksArgs {
  catalogAlbumId: string;
}

export function useAlbumPurchaseLinks({ catalogAlbumId }: UseAlbumPurchaseLinksArgs) {
  return trpc.contentDetail.albumPurchaseLinks.useQuery(
    { catalogAlbumId },
    {
      enabled: !!catalogAlbumId,
      staleTime: PURCHASE_LINKS_STALE_TIME,
      gcTime: CONTENT_DETAIL_GC_TIME,
      refetchInterval: (query) => purchaseLinksRefetchInterval(query.state.data?.pending),
      trpc: { context: { skipBatch: true } },
    }
  );
}
