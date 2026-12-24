import { useCallback, useState } from "react";

import { useRequest } from "../requests/useRequest";
import { suggestedTrackRequest } from "./helpers";
import type { SuggestedTrackToAdd } from "./types";

export function useEnsureTrackRequest() {
  const { mutateAsync } = useRequest();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const ensure = useCallback(
    async (track: SuggestedTrackToAdd): Promise<string | null> => {
      if (track.requestId !== null) return track.requestId;
      setPendingId(track.externalId);
      try {
        return (await mutateAsync(suggestedTrackRequest(track))).requestDbId;
      } catch {
        return null;
      } finally {
        setPendingId(null);
      }
    },
    [mutateAsync]
  );

  return { ensure, pendingId };
}
