import { trpc } from "@utils/trpc";

export function useArtistPairs() {
  return trpc.library.scan.artistPairs.list.useQuery(undefined, { staleTime: 30 * 1000 });
}
