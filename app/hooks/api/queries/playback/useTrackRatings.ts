import { trpc } from "@utils/trpc";

import { FAVORITE_STALE_TIME } from "./constants";

export function useTrackRatings(trackIds: string[]) {
  return trpc.playback.trackRatings.useQuery(
    { trackIds },
    { enabled: trackIds.length > 0, staleTime: FAVORITE_STALE_TIME }
  );
}
