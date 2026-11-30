import { trpc } from "@utils/trpc";

export function useArtistShows(catalogArtistId: string) {
  return trpc.concerts.forArtist.useQuery({ catalogArtistId }, { enabled: !!catalogArtistId });
}
