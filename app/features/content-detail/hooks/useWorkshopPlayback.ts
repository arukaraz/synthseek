"use client";

import { useMemo } from "react";

import type { WorkshopPlayback } from "../components/PlaylistWorkshop/types";
import { useDetailPlayback } from "./useDetailPlayback";

const nothingToSettle = () => Promise.resolve();

export function useWorkshopPlayback(
  playlistId: string,
  onClose: () => void,
  settle: () => Promise<void> = nothingToSettle
): WorkshopPlayback {
  const { play, shuffle, enqueue } = useDetailPlayback(onClose, "phone");

  return useMemo(() => {
    const target = { kind: "playlist" as const, playlistId };
    return {
      onPlay: async () => {
        await settle();
        await play(target);
      },
      onShuffle: async () => {
        await settle();
        await shuffle(target);
      },
      onEnqueue: async () => {
        await settle();
        await enqueue(target);
      },
    };
  }, [playlistId, settle, play, shuffle, enqueue]);
}
