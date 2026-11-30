import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LIVE_RECONNECT_ATTEMPTS, LIVE_RECONNECT_PAUSE_MS } from "../constants";
import type { EngineCallbacks, LiveEngineCallbacks, LiveStation } from "../types";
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

const engine = vi.hoisted(() => ({ handlers: null as Pick<EngineCallbacks, "onFailure"> | null }));
const live = vi.hoisted(() => ({
  callbacks: null as LiveEngineCallbacks | null,
  openLive: vi.fn(),
  closeLive: vi.fn(),
  applyLiveVolume: vi.fn(),
}));
const session = vi.hoisted(() => ({
  publishStationSession: vi.fn(),
  clearMediaSession: vi.fn(),
  publishMediaSession: vi.fn(),
  publishPlaybackState: vi.fn(),
  publishPosition: vi.fn(),
}));

vi.mock("../engine", () => ({
  applyVolume: vi.fn(),
  canPlayMime: () => true,
  connectEngine: vi.fn((h: Pick<EngineCallbacks, "onFailure">) => {
    engine.handlers = h;
  }),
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
  openLive: live.openLive,
  closeLive: live.closeLive,
  applyLiveVolume: live.applyLiveVolume,
}));

vi.mock("../media-session", () => session);

function track(id: string): PlayerTrack {
  return {
    id,
    title: `Title ${id}`,
    artist: "Daft Punk",
    album: "Homework",
    durationSeconds: 200,
    format: "mp3",
    bitrateKbps: 320,
    lossless: false,
    tone: "primary",
    artworkUrl: null,
    albumId: "album-1",
    replayGain: { trackGain: null, albumGain: null, trackPeak: null, albumPeak: null },
    sources: [],
  };
}

function station(id: string): LiveStation {
  return {
    id,
    name: `Station ${id}`,
    codec: "mp3",
    bitrateKbps: 128,
    tags: ["jazz"],
    country: "FR",
    homepageUrl: null,
  };
}

const STATIONS = [station("s1"), station("s2"), station("s3")];

async function freshStore(): Promise<typeof import("../store")> {
  vi.resetModules();
  return import("../store");
}

function addressOf(call: number): string {
  const url = live.openLive.mock.calls[call]?.[0];
  if (typeof url !== "string") throw new Error("no address opened");
  return url;
}

function stationOfAddress(url: string): string {
  return url.split("/internet-radio/")[1]?.split("/stream")[0] ?? "";
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("starting a station", () => {
  it("empties the queue, stops the track engine and opens the relay", async () => {
    const store = await freshStore();
    const engineModule = await import("../engine");
    const cleared = vi.fn();
    store.setQueueClearedHandler(cleared);
    store.actions.playQueue([track("a"), track("b")], 0);
    vi.mocked(engineModule.stop).mockClear();

    store.actions.playStations(STATIONS, 1);

    const snapshot = store.getSnapshot();
    expect(snapshot.queue).toEqual([]);
    expect(snapshot.live?.stations[snapshot.live.index]?.id).toBe("s2");
    expect(snapshot.playing).toBe(false);
    expect(snapshot.started).toBe(false);
    expect(engineModule.stop).toHaveBeenCalled();
    expect(cleared).toHaveBeenCalled();
    expect(stationOfAddress(addressOf(0))).toBe("s2");
  });

  it("keeps the queue empty and the track flags off for as long as it plays", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    live.callbacks?.onPlaying();

    const snapshot = store.getSnapshot();
    expect(snapshot.live?.status).toBe("playing");
    expect(snapshot.queue).toEqual([]);
    expect(snapshot.playing).toBe(false);
  });
});

describe("every path that starts or arms a track ends live mode", () => {
  const paths: Array<[string, (store: typeof import("../store")) => void]> = [
    ["playQueue", (store) => store.actions.playQueue([track("a")], 0)],
    ["playShuffled", (store) => store.actions.playShuffled([track("a"), track("b")])],
    ["playStation", (store) => store.actions.playStation(track("a"), [track("a"), track("b")])],
    ["addToQueue", (store) => void store.actions.addToQueue([track("a")])],
    ["playNext", (store) => void store.actions.playNext([track("a")])],
  ];

  it.each(paths)("%s", async (_name, start) => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    live.closeLive.mockClear();

    start(store);

    expect(store.getSnapshot().live).toBeNull();
    expect(store.getSnapshot().queue.length).toBeGreaterThan(0);
    expect(live.closeLive).toHaveBeenCalled();
  });
});

describe("moving between stations", () => {
  it("wraps in both directions and opens a fresh address each time", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 2);

    store.actions.next();
    expect(store.getSnapshot().live?.index).toBe(0);

    store.actions.previous();
    expect(store.getSnapshot().live?.index).toBe(2);

    expect(live.openLive).toHaveBeenCalledTimes(3);
    expect(new Set([addressOf(0), addressOf(1), addressOf(2)]).size).toBe(3);
  });

  it("does nothing with one station", async () => {
    const store = await freshStore();
    store.actions.playStations([station("only")], 0);

    store.actions.next();
    store.actions.previous();

    expect(store.getSnapshot().live?.index).toBe(0);
    expect(live.openLive).toHaveBeenCalledTimes(1);
  });
});

describe("stop and play", () => {
  it("closes the connection on stop and opens a different address on play", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    live.callbacks?.onPlaying();
    live.closeLive.mockClear();

    store.actions.togglePlay();
    expect(live.closeLive).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().live?.status).toBe("stopped");

    store.actions.togglePlay();
    expect(store.getSnapshot().live?.status).toBe("connecting");
    expect(live.openLive).toHaveBeenCalledTimes(2);
    expect(addressOf(1)).not.toBe(addressOf(0));
  });

  it("stopStation closes the connection, leaves live mode and clears the media session", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    live.closeLive.mockClear();

    store.actions.stopStation();

    expect(live.closeLive).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().live).toBeNull();
    expect(session.clearMediaSession).toHaveBeenCalled();
  });

  it("forgetStation ends live mode when the station on air is the one forgotten", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 1);
    live.closeLive.mockClear();

    store.actions.forgetStation("s2");

    expect(live.closeLive).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().live).toBeNull();
  });

  it("forgetStation drops another station of the session without touching the one on air", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 1);
    live.openLive.mockClear();
    live.closeLive.mockClear();

    store.actions.forgetStation("s1");

    const session = store.getSnapshot().live;
    expect(session?.stations.map((entry) => entry.id)).toEqual(["s2", "s3"]);
    expect(session?.index).toBe(0);
    expect(live.openLive).not.toHaveBeenCalled();
    expect(live.closeLive).not.toHaveBeenCalled();

    store.actions.next();
    expect(stationOfAddress(addressOf(0))).toBe("s3");
    store.actions.next();
    expect(stationOfAddress(addressOf(1))).toBe("s2");
  });

  it("forgetStation ignores a station the session does not hold", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 1);

    store.actions.forgetStation("elsewhere");

    expect(store.getSnapshot().live?.stations).toHaveLength(3);
    expect(store.getSnapshot().live?.index).toBe(1);
  });

  it("goes quiet for another sound of the page and comes back when it is handed back", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    live.callbacks?.onPlaying();
    live.closeLive.mockClear();

    store.actions.pauseHere();
    expect(live.closeLive).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().live?.status).toBe("stopped");

    store.actions.resumeHere();
    expect(store.getSnapshot().live?.status).toBe("connecting");
    expect(live.openLive).toHaveBeenCalledTimes(2);
  });

  it("is not reopened by a hand-back while it is already connected", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    live.callbacks?.onPlaying();

    store.actions.resumeHere();

    expect(live.openLive).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().live?.status).toBe("playing");
  });
});

describe("a relay that does not answer", () => {
  it("reconnects a bounded number of times, then settles on failed", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);

    for (let round = 0; round < LIVE_RECONNECT_ATTEMPTS; round += 1) {
      live.callbacks?.onFailure();
      expect(store.getSnapshot().live?.status).toBe("connecting");
      vi.advanceTimersByTime(LIVE_RECONNECT_PAUSE_MS);
    }
    expect(live.openLive).toHaveBeenCalledTimes(1 + LIVE_RECONNECT_ATTEMPTS);

    live.callbacks?.onFailure();
    expect(store.getSnapshot().live?.status).toBe("failed");
    vi.advanceTimersByTime(LIVE_RECONNECT_PAUSE_MS * 5);
    expect(live.openLive).toHaveBeenCalledTimes(1 + LIVE_RECONNECT_ATTEMPTS);
  });

  it("lets the next and previous controls still move off a failed station", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    for (let round = 0; round <= LIVE_RECONNECT_ATTEMPTS; round += 1) {
      live.callbacks?.onFailure();
      vi.advanceTimersByTime(LIVE_RECONNECT_PAUSE_MS);
    }
    expect(store.getSnapshot().live?.status).toBe("failed");

    store.actions.next();

    expect(store.getSnapshot().live?.status).toBe("connecting");
    expect(store.getSnapshot().live?.index).toBe(1);
  });
});

describe("setStationTitle", () => {
  it("takes the title of the live station and ignores any other id", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);
    live.callbacks?.onPlaying();

    store.actions.setStationTitle("s2", "Not mine");
    expect(store.getSnapshot().live?.title).toBeNull();

    store.actions.setStationTitle("s1", "  Giant Steps  ");
    expect(store.getSnapshot().live?.title).toBe("Giant Steps");
  });
});

describe("remote state while a station is live", () => {
  it("ignores a remote queue and a seek", async () => {
    const store = await freshStore();
    store.actions.playStations(STATIONS, 0);

    store.actions.seekTo(30);
    store.actions.toggleShuffle();
    store.actions.cycleRepeat();

    const snapshot = store.getSnapshot();
    expect(snapshot.live).not.toBeNull();
    expect(snapshot.positionSeconds).toBe(0);
    expect(snapshot.shuffle).toBe(false);
    expect(snapshot.repeat).toBe("off");
  });
});
