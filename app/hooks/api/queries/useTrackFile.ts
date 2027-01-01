import { trpc } from "@utils/trpc";

export function useTrackFile(trackId: string) {
  return trpc.requests.getTrackFile.useQuery({ trackId });
}
