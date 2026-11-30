import { trpc } from "@utils/trpc";

export function useShowsLocation() {
  return trpc.concerts.location.useQuery();
}
