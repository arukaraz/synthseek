import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LiveEngineCallbacks, LiveStation } from "../types";
import type { PlayerTrack } from "@components/Player";

vi.mock("@components/Player", () => ({
  closeMiniWindow: vi.fn(),
  openMiniWindow: vi.fn(() => Promise.resolve(true)),
  nextRepeat: (repeat: string) => (repeat === "off" ? "all" : repeat === "all" ? "one" : "off"),
  restorablePlayerMode: () => "normal",
  shouldRestart: () => false,
}));

vi.mock("@utils/artworkProxy", () => ({ artworkProxySrc: (value: string) => value }));
vi.mock("../announce", () => ({ announce: vi.fn() }));

const live = vi.hoisted(() => ({ callbacks: null as LiveEngineCallbacks | null }));

vi.mock("../engine", () => ({
  applyVolume: vi.fn(),
  canPlayMime: () => true,
  connectEngine: vi.fn(),
  loadAndPlay: vi.fn(),
  loadAt: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  seek: vi.fn(),
  stop: vi.fn(),
  prime: vi.fn(),
  cancelPrime: vi.fn(),
  primedUrl: () => null,
  crossfadeTo: vi.fn(),
  setActiveTrackGain: vi.fn(),
}));

vi.mock("../live-engine", () => ({
  connectLive: vi.fn((next: LiveEngineCallbacks) => {
    live.callbacks = next;
  }),
  openLive: vi.fn(),
  closeLive: vi.fn(),
  applyLiveVolume: vi.fn(),
}));

vi.mock("../media-session", () => ({
  clearMediaSession: vi.fn(),
  publishMediaSession: vi.fn(),
  publishStationSession: vi.fn(),
  publishPlaybackState: vi.fn(),
  publishPosition: vi.fn(),
}));

const STATIONS: LiveStation[] = [
  { id: "s1", name: "One", codec: null, bitrateKbps: null, tags: [], country: null, homepageUrl: null },
  { id: "s2", name: "Two", codec: null, bitrateKbps: null, tags: [], country: null, homepageUrl: null },
];

function track(id: string): PlayerTrack {
  return {
    id,
    title: id,
    artist: "A",
    album: "B",
    durationSeconds: 100,
    format: "mp3",
    bitrateKbps: 320,
    lossless: false,
    tone: "primary",
    artworkUrl: null,
    albumId: "x",
    replayGain: { trackGain: null, albumGain: null, trackPeak: null, albumPeak: null },
    sources: [],
  };
}

async function fresh() {
  vi.resetModules();
  const store = await import("../store");
  const hook = await import("../useLiveStation");
  return { store, snapshot: hook.liveStationSnapshot };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useLiveStation snapshot", () => {
  it("is null with no station, and the same object while nothing it shows has changed", async () => {
    const { store, snapshot } = await fresh();
    expect(snapshot()).toBeNull();

    store.actions.playStations(STATIONS, 0);
    const first = snapshot();
    store.actions.setStationTitle("s1", "A song");
    store.actions.setVolume(0.3);

    expect(first).toEqual({ stationId: "s1", status: "connecting" });
    expect(snapshot()).toBe(first);
  });

  it("becomes a new object when the status or the station changes", async () => {
    const { store, snapshot } = await fresh();
    store.actions.playStations(STATIONS, 0);
    const connecting = snapshot();

    live.callbacks?.onPlaying();
    const playing = snapshot();
    expect(playing).not.toBe(connecting);
    expect(playing?.status).toBe("playing");

    store.actions.next();
    expect(snapshot()?.stationId).toBe("s2");
  });

  it("goes back to null when a track takes over", async () => {
    const { store, snapshot } = await fresh();
    store.actions.playStations(STATIONS, 0);

    store.actions.playQueue([track("a")], 0);

    expect(snapshot()).toBeNull();
  });
});
