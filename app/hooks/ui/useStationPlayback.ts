"use client";

import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import { playerActions, useLiveStation, type LiveStationStatus } from "@hooks/ui/player";
import { revealStageOnPhone } from "@hooks/ui/player/stageOnPhone";
import { useCallback } from "react";

export function useStationPlayback(): {
  toggleStation: (stations: readonly RadioStation[], stationId: string) => void;
  statusOf: (stationId: string) => LiveStationStatus | null;
} {
  const live = useLiveStation();
  const liveId = live?.stationId ?? null;

  const toggleStation = useCallback(
    (stations: readonly RadioStation[], stationId: string) => {
      if (liveId === stationId) {
        playerActions.togglePlay();
        return;
      }
      const index = stations.findIndex((station) => station.id === stationId);
      if (index < 0) return;
      playerActions.playStations(stations, index);
      revealStageOnPhone();
    },
    [liveId]
  );

  const statusOf = useCallback(
    (stationId: string) => (live !== null && live.stationId === stationId ? live.status : null),
    [live]
  );

  return { toggleStation, statusOf };
}
