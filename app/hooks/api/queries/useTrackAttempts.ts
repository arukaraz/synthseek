import { trpc } from "@utils/trpc";

export function useTrackAttempts(trackId: string) {
  return trpc.requests.getTrackAttempts.useQuery({ trackId });
}
