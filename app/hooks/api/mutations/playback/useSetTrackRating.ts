import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

import { useRefreshRatings } from "./useRefreshRatings";

export function useSetTrackRating() {
  const refresh = useRefreshRatings();

  return trpc.playback.setTrackRating.useMutation({
    onError: (error) => errorToast(error, "playback.ratingFailed"),
    onSettled: () => refresh(),
  });
}
