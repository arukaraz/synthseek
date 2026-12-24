import { useMutationState } from "@tanstack/react-query";
import { getMutationKey } from "@trpc/react-query";
import { trpc } from "@utils/trpc";

import { PendingRatingSchema } from "./schemas";

export function useShownRating(trackId: string | null, stored: number | null): number | null {
  const pending = useMutationState({
    filters: { mutationKey: getMutationKey(trpc.playback.setTrackRating), status: "pending" },
    select: (mutation) => PendingRatingSchema.safeParse(mutation.state.variables),
  });
  const latest = pending
    .flatMap((entry) => (entry.success && entry.data.trackId === trackId ? [entry.data] : []))
    .at(-1);
  return latest === undefined ? stored : latest.rating;
}
