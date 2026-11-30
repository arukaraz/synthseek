import { trpc } from "@utils/trpc";

import { NOW_PLAYING_POLL_MS } from "./constants";

export function useStationNowPlaying(stationId: string | null) {
  return trpc.internetRadio.nowPlaying.useQuery(
    { id: stationId ?? "" },
    {
      enabled: stationId !== null,
      refetchInterval: NOW_PLAYING_POLL_MS,
      gcTime: 0,
      retry: false,
    }
  );
}
