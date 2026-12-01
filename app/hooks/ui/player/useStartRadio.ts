"use client";

import type { PlayerTrack } from "@components/Player";
import { useRadioTracksFetcher } from "@hooks/api";
import type { PlayableTracksTarget } from "@hooks/api/queries/library/types";
import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { AUTOPLAY_STATION_SIZE } from "./constants";
import { playerTrackFrom } from "./helpers";
import { revealStageOnPhone } from "./stageOnPhone";
import { actions } from "./store";
import type { PlaybackStartOptions } from "./types";

export function useStartRadio(
  { revealStage }: PlaybackStartOptions = { revealStage: true }
): (target: PlayableTracksTarget, seed: PlayerTrack | null) => Promise<boolean> {
  const { t } = useTranslation("player");
  const fetchRadio = useRadioTracksFetcher();
  const inFlight = useRef(false);

  return useCallback(
    async (target: PlayableTracksTarget, seed: PlayerTrack | null) => {
      if (inFlight.current) return false;
      inFlight.current = true;
      try {
        const result = await fetchRadio({ seed: target, excludeTrackIds: [], count: AUTOPLAY_STATION_SIZE });
        const tracks = result.items.map(playerTrackFrom);
        if (tracks.length === 0) {
          toast.info(t("queue.radioEmpty"));
          return false;
        }
        actions.playStation(seed, tracks);
        if (revealStage) revealStageOnPhone();
        return true;
      } catch {
        toast.error(t("queue.loadFailed"));
        return false;
      } finally {
        inFlight.current = false;
      }
    },
    [fetchRadio, revealStage, t]
  );
}
