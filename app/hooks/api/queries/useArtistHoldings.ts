import { trpc } from "@utils/trpc";

export function useArtistHoldings(artistId: string) {
  return trpc.library.scan.artistPairs.holdings.useQuery(
    { artistId },
    { enabled: artistId.length > 0, staleTime: 30 * 1000 }
  );
}
