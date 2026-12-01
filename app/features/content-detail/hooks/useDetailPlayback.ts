"use client";

import { useCallback } from "react";

import type { PlayableTracksTarget } from "@hooks/api/queries/library/types";
import { onPhoneLayout, revealStageOnPhone } from "@hooks/ui/player/stageOnPhone";
import { useEntityPlayback } from "@hooks/ui/useEntityPlayback";

import type { DetailCloseRule, DetailPlayback } from "../types";

export function useDetailPlayback(onClose: () => void, closesOn: DetailCloseRule = "start"): DetailPlayback {
  const { playEntity, playEntityFrom, shuffleEntity, enqueueEntity, startRadio } = useEntityPlayback({
    revealStage: false,
  });

  const leaveFor = useCallback(
    (started: boolean) => {
      if (!started) return;
      onClose();
      revealStageOnPhone();
    },
    [onClose]
  );
  const leaveOnPhoneFor = useCallback(
    (started: boolean) => {
      if (onPhoneLayout()) leaveFor(started);
    },
    [leaveFor]
  );
  const leaveForWhole = closesOn === "start" ? leaveFor : leaveOnPhoneFor;

  const play = useCallback(
    async (target: PlayableTracksTarget) => leaveForWhole(await playEntity(target)),
    [leaveForWhole, playEntity]
  );
  const shuffle = useCallback(
    async (target: PlayableTracksTarget) => leaveForWhole(await shuffleEntity(target)),
    [leaveForWhole, shuffleEntity]
  );
  const radio = useCallback(
    async (target: PlayableTracksTarget) => leaveForWhole(await startRadio(target)),
    [leaveForWhole, startRadio]
  );
  const enqueue = useCallback(
    async (target: PlayableTracksTarget) => {
      await enqueueEntity(target);
    },
    [enqueueEntity]
  );
  const playTrack = useCallback(
    async (trackId: string) => leaveOnPhoneFor(await playEntity({ kind: "tracks", trackIds: [trackId] })),
    [leaveOnPhoneFor, playEntity]
  );
  const playTrackFrom = useCallback(
    async (target: PlayableTracksTarget, trackId: string) => leaveOnPhoneFor(await playEntityFrom(target, trackId)),
    [leaveOnPhoneFor, playEntityFrom]
  );

  return { play, shuffle, radio, enqueue, playTrack, playTrackFrom };
}
