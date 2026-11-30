import { LIVE_RECONNECT_ATTEMPTS, LIVE_RECONNECT_PAUSE_MS, LIVE_STABLE_MS } from "./constants";
import { liveStreamUrlFor } from "./helpers";
import { closeLive, connectLive, openLive } from "./live-engine";
import { clearMediaSession, publishPlaybackState, publishStationSession } from "./media-session";
import type { LiveControls, LiveHost, LiveSession, LiveStation, LiveStationStatus } from "./types";

export function liveStationOf(live: LiveSession | null): LiveStation | null {
  return live === null ? null : (live.stations[live.index] ?? null);
}

export function createLiveSession(host: LiveHost): LiveControls {
  let attempt = 0;
  let connection = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let stableTimer: ReturnType<typeof setTimeout> | undefined;

  function clearTimers(): void {
    clearTimeout(retryTimer);
    clearTimeout(stableTimer);
    retryTimer = undefined;
    stableTimer = undefined;
  }

  function release(): void {
    clearTimers();
    attempt = 0;
    closeLive();
  }

  function advertise(): void {
    const live = host.read().live;
    const station = liveStationOf(live);
    if (live === null || station === null) return;
    publishStationSession(station.name, live.title, host.handlers());
    publishPlaybackState(live.status === "connecting" || live.status === "playing");
  }

  function settle(status: LiveStationStatus, title: string | null): void {
    const live = host.read().live;
    if (live === null) return;
    host.write({ live: { ...live, status, title } });
    publishPlaybackState(status === "connecting" || status === "playing");
  }

  function connect(): void {
    const target = liveStationOf(host.read().live);
    if (target === null) return;
    clearTimeout(retryTimer);
    retryTimer = undefined;
    connection += 1;
    const { volume, muted } = host.read();
    openLive(liveStreamUrlFor(target.id, `${Date.now().toString(36)}-${connection}`), volume, muted);
  }

  function open(live: LiveSession): void {
    release();
    host.write({ live, queueOpen: false, lyricsOpen: false, devicesOpen: false, roomOpen: false });
    advertise();
    connect();
  }

  function halt(): void {
    release();
    settle("stopped", null);
  }

  function end(): void {
    release();
    if (host.read().live === null) return;
    host.write({ live: null });
    clearMediaSession();
  }

  connectLive({
    onPlaying: () => {
      const live = host.read().live;
      if (live === null) return;
      clearTimeout(stableTimer);
      stableTimer = setTimeout(() => {
        attempt = 0;
      }, LIVE_STABLE_MS);
      settle("playing", live.title);
    },
    onPaused: () => {
      clearTimers();
      attempt = 0;
      settle("stopped", null);
    },
    onFailure: () => {
      if (host.read().live === null) return;
      clearTimeout(stableTimer);
      if (attempt < LIVE_RECONNECT_ATTEMPTS) {
        attempt += 1;
        settle("connecting", null);
        retryTimer = setTimeout(connect, LIVE_RECONNECT_PAUSE_MS);
        return;
      }
      settle("failed", null);
    },
  });

  return {
    play(stations, index) {
      if (stations.length === 0) return;
      const at = Math.min(Math.max(0, Number.isFinite(index) ? Math.trunc(index) : 0), stations.length - 1);
      host.prepare();
      open({ stations, index: at, status: "connecting", title: null });
    },
    toggle() {
      const live = host.read().live;
      if (live === null) return;
      if (live.status === "connecting" || live.status === "playing") {
        halt();
        return;
      }
      release();
      settle("connecting", null);
      connect();
    },
    stop() {
      const live = host.read().live;
      if (live === null || live.status === "stopped") return;
      halt();
    },
    move(step) {
      const live = host.read().live;
      if (live === null || live.stations.length < 2) return;
      const count = live.stations.length;
      open({ ...live, index: (live.index + step + count) % count, status: "connecting", title: null });
    },
    setTitle(stationId, title) {
      const live = host.read().live;
      const station = liveStationOf(live);
      if (live === null || station === null || station.id !== stationId) return;
      if (live.status !== "connecting" && live.status !== "playing") return;
      const next = title === null || title.trim().length === 0 ? null : title.trim();
      if (next === live.title) return;
      host.write({ live: { ...live, title: next } });
      advertise();
    },
    forget(stationId) {
      const live = host.read().live;
      if (live === null) return;
      const at = live.stations.findIndex((station) => station.id === stationId);
      if (at < 0) return;
      if (at === live.index) {
        end();
        return;
      }
      host.write({
        live: {
          ...live,
          stations: live.stations.filter((station) => station.id !== stationId),
          index: at < live.index ? live.index - 1 : live.index,
        },
      });
      advertise();
    },
    end,
    release,
  };
}
