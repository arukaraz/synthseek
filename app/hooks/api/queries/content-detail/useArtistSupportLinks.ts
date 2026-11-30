import { trpc } from "@utils/trpc";

import { CONTENT_DETAIL_GC_TIME, PURCHASE_LINKS_STALE_TIME } from "./constants";
import { purchaseLinksRefetchInterval } from "./helpers";

interface UseArtistSupportLinksArgs {
  catalogArtistId: string;
  artistName: string;
}

export function useArtistSupportLinks({ catalogArtistId, artistName }: UseArtistSupportLinksArgs) {
  return trpc.contentDetail.artistSupportLinks.useQuery(
    { catalogArtistId, artistName },
    {
      enabled: !!catalogArtistId && !!artistName,
      staleTime: PURCHASE_LINKS_STALE_TIME,
      gcTime: CONTENT_DETAIL_GC_TIME,
      refetchInterval: (query) => purchaseLinksRefetchInterval(query.state.data?.pending),
      trpc: { context: { skipBatch: true } },
    }
  );
}
