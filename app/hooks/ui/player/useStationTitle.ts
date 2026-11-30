"use client";

import { useStationNowPlaying } from "@hooks/api/queries/internet-radio/useStationNowPlaying";
import { useEffect } from "react";

import { useLiveStation } from "./useLiveStation";
import { playerActions } from "./usePlayer";

export function useStationTitle(): void {
  const live = useLiveStation();
  const airing = live !== null && (live.status === "connecting" || live.status === "playing");
  const airingId = airing ? live.stationId : null;
  const { data, dataUpdatedAt } = useStationNowPlaying(airingId);
  const title = data === undefined ? undefined : data.title;

  useEffect(() => {
    if (airingId === null || title === undefined) return;
    playerActions.setStationTitle(airingId, title);
  }, [airingId, title, dataUpdatedAt]);
}
