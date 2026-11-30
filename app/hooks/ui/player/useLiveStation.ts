"use client";

import { useSyncExternalStore } from "react";

import { liveStationOf } from "./live-session";
import { getSnapshot, subscribe } from "./store";
import type { LiveStationSnapshot } from "./types";

let cached: LiveStationSnapshot | null = null;

export function liveStationSnapshot(): LiveStationSnapshot | null {
  const live = getSnapshot().live;
  const station = liveStationOf(live);
  if (live === null || station === null) {
    cached = null;
    return null;
  }
  if (cached === null || cached.stationId !== station.id || cached.status !== live.status) {
    cached = { stationId: station.id, status: live.status };
  }
  return cached;
}

export function useLiveStation(): LiveStationSnapshot | null {
  return useSyncExternalStore(subscribe, liveStationSnapshot, () => null);
}
