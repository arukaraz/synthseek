import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SESSION_SAVE_INTERVAL_MS } from "../constants";
import type { PlayerSessionState, SessionSnapshot } from "../types";

interface SavedTrack {
  id: string;
  title: string;
  artist: string;
  albumName: string;
  album_id: string;
  albumArt: string | null;
  duration_ms: number;
  format: string;
  file_format: string | null;
  bitrate: number;
  file_bitrate: number | null;
  playable: boolean;
  sources: Array<{ key: string; format: string | null; bitrate: number | null }>;
}

interface SavedSession {
  tracks: SavedTrack[];
  autoplayTrackIds: string[];
  currentTrackId: string | null;
  positionMs: number;
  resumedFrom: string | null;
  queueRevision: string;
  playOrder: string[] | null;
}

interface WholeSaveOptions {
  onSuccess: (saved: { queueRevision: string | null }) => void;
  onError: () => void;
}

interface PositionReport {
  queueRevision: string;
  currentTrackId: string | null;
  positionMs: number;
}

interface PositionSaveOptions {
  onSuccess: (answer: { saved: boolean }) => void;
}

const api = vi.hoisted(() => ({
  settleSaves: true,
  session: null as SavedSession | null | undefined,
  refetch: vi.fn(async () => ({ data: null as SavedSession | null })),
  save: vi.fn<(snapshot: SessionSnapshot, options: WholeSaveOptions) => void>(),
  position: vi.fn<(report: PositionReport, options: PositionSaveOptions) => void>(),
}));

vi.mock("@hooks/api", () => ({
  usePlaybackSession: () => ({ data: api.session, refetch: api.refetch }),
  useSavePlaybackSession: () => ({ mutate: api.save }),
  useSavePlaybackPosition: () => ({ mutate: api.position }),
}));

vi.mock("@hooks/api/mutations/widgets/useSetListActions", () => ({
  useRecordSkip: () => ({ mutate: vi.fn() }),
}));

const commands = vi.hoisted(() => ({
  takeOver: null as (() => void) | null,
  unknownTrack: null as ((trackId: string) => void) | null,
}));

vi.mock("../commands", () => ({
  setTakeOverHandler: (handler: (() => void) | null) => {
    commands.takeOver = handler;
  },
  setUnknownTrackHandler: (handler: ((trackId: string) => void) | null) => {
    commands.unknownTrack = handler;
  },
}));

const store = vi.hoisted(() => ({
  listeners: new Set<() => void>(),
  snapshot: sessionState(),
  snapshotOf: {
    trackIds: [] as string[],
    currentTrackId: null as string | null,
    positionMs: 0,
    playOrder: null as string[] | null,
  },
  restoreSession: vi.fn(),
  takeOver: vi.fn(),
  adoptQueue: vi.fn(),
  playHere: vi.fn(() => false),
  queueCleared: null as (() => void) | null,
}));

vi.mock("../store", () => ({
  setEarlySkipHandler: vi.fn(),
  setQueueClearedHandler: (handler: (() => void) | null) => {
    store.queueCleared = handler;
  },
  actions: {
    restoreSession: store.restoreSession,
    takeOver: store.takeOver,
    adoptQueue: store.adoptQueue,
    playHere: store.playHere,
  },
  getSnapshot: () => store.snapshot,
  sessionSnapshot: (): SessionSnapshot => ({
    ...store.snapshotOf,
    autoplayTrackIds: [],
    trackIds: [...store.snapshotOf.trackIds],
  }),
  subscribe: (listener: () => void) => {
    store.listeners.add(listener);
    return () => {
      store.listeners.delete(listener);
    };
  },
}));

import { usePlayerSessionSync } from "../useSessionSync";

function savedTrack(id: string, overrides: Partial<SavedTrack> = {}): SavedTrack {
  return {
    id,
    title: `Title ${id}`,
    artist: "Air",
    albumName: "Moon Safari",
    album_id: `album-${id}`,
    albumArt: null,
    duration_ms: 200_000,
    format: "mp3",
    file_format: null,
    bitrate: 320,
    file_bitrate: null,
    playable: true,
    sources: [{ key: "local", format: null, bitrate: null }],
    ...overrides,
  };
}

function sessionState(overrides: Partial<PlayerSessionState> = {}): PlayerSessionState {
  return {
    live: null,
    queue: [],
    index: 0,
    playing: false,
    loading: false,
    positionSeconds: 0,
    durationSeconds: 0,
    scrubSeconds: null,
    volume: 0.8,
    muted: false,
    shuffle: false,
    shuffleOrder: [],
    repeat: "off",
    transcoding: false,
    armed: false,
    remote: null,
    offsetSeconds: 0,
    chainVisible: false,
    devicesOpen: false,
    settingsOpen: false,
    autoplay: false,
    autoplayIds: new Set<string>(),
    equalizer: { enabled: false, gainsDb: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], preampDb: 0 },
    equalizerPresets: [],
    compressor: { enabled: false, thresholdDb: -24, ratio: 4, attackMs: 20, releaseMs: 300, kneeDb: 3 },
    conversion: { enabled: false, bitrateKbps: 192 },
    transition: { mode: "gapless", seconds: 5, curve: "equalPower" },
    modesOpen: false,
    queueOpen: false,
    roomOpen: false,
    mode: "normal",
    lyricsOpen: false,
    fullscreen: false,
    consecutiveFailures: 0,
    started: true,
    halt: null,
    sourceChoice: null,
    failedSources: null,
    ...overrides,
  };
}

function publish(): void {
  store.listeners.forEach((listener) => listener());
}

beforeEach(() => {
  vi.clearAllMocks();
  store.listeners.clear();
  store.snapshot = sessionState();
  store.snapshotOf = { trackIds: [], currentTrackId: null, positionMs: 0, playOrder: null };
  store.playHere.mockReturnValue(false);
  api.session = null;
  api.refetch.mockResolvedValue({ data: null });
  api.settleSaves = true;
  api.save.mockImplementation((_snapshot, options) => {
    if (api.settleSaves) options.onError();
  });
  commands.takeOver = null;
  commands.unknownTrack = null;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("restoring the saved session", () => {
  it("arms the queue the listener left behind", () => {
    api.session = {
      tracks: [savedTrack("a"), savedTrack("b")],
      autoplayTrackIds: ["b"],
      currentTrackId: "b",
      positionMs: 45_000,
      resumedFrom: null,
      queueRevision: "q1",
      playOrder: null,
    };

    renderHook(() => usePlayerSessionSync());

    expect(store.restoreSession).toHaveBeenCalledWith(
      [expect.objectContaining({ id: "a" }), expect.objectContaining({ id: "b" })],
      "b",
      45,
      null,
      ["b"],
      null
    );
  });

  it("restores the order a shuffled queue was playing in", () => {
    api.session = {
      tracks: [savedTrack("a"), savedTrack("b"), savedTrack("c")],
      autoplayTrackIds: [],
      currentTrackId: "c",
      positionMs: 0,
      resumedFrom: null,
      queueRevision: "q1",
      playOrder: ["c", "a", "b"],
    };

    renderHook(() => usePlayerSessionSync());

    expect(store.restoreSession).toHaveBeenCalledWith(expect.anything(), "c", 0, null, [], ["c", "a", "b"]);
  });

  it("leaves out a track the library can no longer play", () => {
    api.session = {
      tracks: [savedTrack("a"), savedTrack("gone", { playable: false })],
      autoplayTrackIds: [],
      currentTrackId: "a",
      positionMs: 0,
      resumedFrom: null,
      queueRevision: "q1",
      playOrder: null,
    };

    renderHook(() => usePlayerSessionSync());

    expect(store.restoreSession.mock.calls[0]?.[0]).toHaveLength(1);
  });

  it("names the device the session was handed on from", () => {
    api.session = {
      tracks: [savedTrack("a")],
      autoplayTrackIds: [],
      currentTrackId: "a",
      positionMs: 0,
      resumedFrom: "Kitchen",
      queueRevision: "q1",
      playOrder: null,
    };

    renderHook(() => usePlayerSessionSync());

    expect(store.restoreSession).toHaveBeenCalledWith(expect.anything(), "a", 0, "Kitchen", [], null);
  });

  it("does nothing while the saved session is still being fetched", () => {
    api.session = undefined;

    renderHook(() => usePlayerSessionSync());

    expect(store.restoreSession).not.toHaveBeenCalled();
  });

  it("does nothing when there is no saved session", () => {
    api.session = null;

    renderHook(() => usePlayerSessionSync());

    expect(store.restoreSession).not.toHaveBeenCalled();
  });

  it("restores once, however often the query re-reports the same data", () => {
    api.session = {
      tracks: [savedTrack("a")],
      autoplayTrackIds: [],
      currentTrackId: "a",
      positionMs: 0,
      resumedFrom: null,
      queueRevision: "q1",
      playOrder: null,
    };

    const { rerender } = renderHook(() => usePlayerSessionSync());
    api.session = {
      tracks: [savedTrack("b")],
      autoplayTrackIds: [],
      currentTrackId: "b",
      positionMs: 0,
      resumedFrom: null,
      queueRevision: "q1",
      playOrder: null,
    };
    rerender();

    expect(store.restoreSession).toHaveBeenCalledTimes(1);
  });
});

describe("taking the sound over from another device", () => {
  it("plays what is already in this queue rather than fetching it again", async () => {
    renderHook(() => usePlayerSessionSync());
    store.playHere.mockReturnValue(true);

    commands.takeOver?.();

    expect(api.refetch).not.toHaveBeenCalled();
    expect(store.takeOver).not.toHaveBeenCalled();
  });

  it("fetches the handed-over queue when this player does not hold it", async () => {
    api.refetch.mockResolvedValue({
      data: {
        tracks: [savedTrack("a"), savedTrack("b")],
        autoplayTrackIds: ["b"],
        currentTrackId: "b",
        positionMs: 30_000,
        resumedFrom: null,
        queueRevision: "q1",
        playOrder: null,
      },
    });
    renderHook(() => usePlayerSessionSync());

    commands.takeOver?.();

    await vi.waitFor(() =>
      expect(store.takeOver).toHaveBeenCalledWith(
        [expect.objectContaining({ id: "a" }), expect.objectContaining({ id: "b" })],
        "b",
        30,
        ["b"],
        null
      )
    );
  });

  it("stays put when the hand-over fetch comes back empty", async () => {
    api.refetch.mockResolvedValue({ data: null });
    renderHook(() => usePlayerSessionSync());

    commands.takeOver?.();

    await vi.waitFor(() => expect(api.refetch).toHaveBeenCalled());
    expect(store.takeOver).not.toHaveBeenCalled();
  });

  it("lets go of the handler when the player unmounts", () => {
    const { unmount } = renderHook(() => usePlayerSessionSync());

    unmount();

    expect(commands.takeOver).toBeNull();
  });
});

describe("adopting a queue another device announced", () => {
  it("says nothing when the track is already in this queue", () => {
    store.snapshot = sessionState({
      queue: [
        {
          id: "a",
          title: "a",
          artist: "Air",
          album: "Moon Safari",
          durationSeconds: 200,
          format: "mp3",
          bitrateKbps: 320,
          lossless: false,
          tone: "primary",
          artworkUrl: null,
          albumId: "album-1",
          replayGain: { trackGain: null, albumGain: null, trackPeak: null, albumPeak: null },
          sources: [],
        },
      ],
    });
    renderHook(() => usePlayerSessionSync());

    commands.unknownTrack?.("a");

    expect(api.refetch).not.toHaveBeenCalled();
  });

  it("fetches and adopts the shared queue for a track it has never seen", async () => {
    api.refetch.mockResolvedValue({
      data: {
        tracks: [savedTrack("x")],
        autoplayTrackIds: ["x"],
        currentTrackId: "x",
        positionMs: 0,
        resumedFrom: null,
        queueRevision: "q1",
        playOrder: null,
      },
    });
    renderHook(() => usePlayerSessionSync());

    commands.unknownTrack?.("x");

    await vi.waitFor(() =>
      expect(store.adoptQueue).toHaveBeenCalledWith([expect.objectContaining({ id: "x" })], "x", ["x"], null)
    );
  });

  it("stays put when the shared queue comes back empty", async () => {
    api.refetch.mockResolvedValue({ data: null });
    renderHook(() => usePlayerSessionSync());

    commands.unknownTrack?.("x");

    await vi.waitFor(() => expect(api.refetch).toHaveBeenCalled());
    expect(store.adoptQueue).not.toHaveBeenCalled();
  });

  it("lets go of the handler when the player unmounts", () => {
    const { unmount } = renderHook(() => usePlayerSessionSync());

    unmount();

    expect(commands.unknownTrack).toBeNull();
  });
});

describe("saving the session as it moves", () => {
  it("saves the queue the first time it holds anything", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a", "b"], currentTrackId: "a", positionMs: 0, playOrder: null };

    publish();

    expect(api.save).toHaveBeenCalledWith(
      { trackIds: ["a", "b"], autoplayTrackIds: [], currentTrackId: "a", positionMs: 0, playOrder: null },
      expect.anything()
    );
  });

  it("saves nothing before the player has started", () => {
    store.snapshot = sessionState({ started: false });
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };

    publish();

    expect(api.save).not.toHaveBeenCalled();
  });

  it("saves nothing while another device holds the sound, whose session is the one that counts", () => {
    store.snapshot = sessionState({
      remote: {
        deviceId: "kitchen",
        deviceName: "Kitchen",
        confirmed: true,
        playing: true,
        track: null,
        positionSeconds: 0,
        shuffle: false,
        repeat: "off",
        volume: 1,
        muted: false,
        transcoding: false,
        updatedAt: Date.now(),
      },
    });
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };

    publish();

    expect(api.save).not.toHaveBeenCalled();
  });

  it("never saves an empty queue over a good one", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: [], currentTrackId: null, positionMs: 0, playOrder: null };

    publish();

    expect(api.save).not.toHaveBeenCalled();
  });

  it("saves nothing when neither the queue nor the position has moved", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    api.save.mockClear();

    publish();

    expect(api.save).not.toHaveBeenCalled();
  });

  it("holds back a position that merely drifted on, so playing a track is not a stream of writes", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    api.save.mockClear();

    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 60_000, playOrder: null };
    publish();

    expect(api.save).not.toHaveBeenCalled();
  });

  it("saves a changed queue straight away rather than waiting out the interval", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    api.save.mockClear();

    store.snapshotOf = { trackIds: ["a", "b"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();

    expect(api.save).toHaveBeenCalledWith(
      { trackIds: ["a", "b"], autoplayTrackIds: [], currentTrackId: "a", positionMs: 0, playOrder: null },
      expect.anything()
    );
  });

  it("saves the drifted position again once the interval has passed", () => {
    vi.useFakeTimers();
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    api.save.mockClear();

    vi.advanceTimersByTime(SESSION_SAVE_INTERVAL_MS + 1);
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 60_000, playOrder: null };
    publish();

    expect(api.save).toHaveBeenCalled();
  });

  it("saves the last held-back position once the interval ends, even when nothing moves after it", () => {
    vi.useFakeTimers();
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 22_000, playOrder: null };
    publish();
    api.save.mockClear();

    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    expect(api.save).not.toHaveBeenCalled();

    vi.advanceTimersByTime(SESSION_SAVE_INTERVAL_MS);

    expect(api.save).toHaveBeenCalledWith(
      { trackIds: ["a"], autoplayTrackIds: [], currentTrackId: "a", positionMs: 0, playOrder: null },
      expect.anything()
    );
  });

  it("saves an empty session when the listener clears the queue, so a reload does not bring it back", () => {
    vi.useFakeTimers();
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 22_000, playOrder: null };
    publish();
    api.save.mockClear();
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();

    store.queueCleared?.();
    vi.advanceTimersByTime(SESSION_SAVE_INTERVAL_MS);

    expect(api.save).toHaveBeenCalledTimes(1);
    expect(api.save).toHaveBeenCalledWith(
      { trackIds: [], autoplayTrackIds: [], currentTrackId: null, positionMs: 0, playOrder: null },
      expect.anything()
    );
  });

  it("drops the held-back save when the player goes away before the interval ends", () => {
    vi.useFakeTimers();
    const { unmount } = renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 22_000, playOrder: null };
    publish();
    api.save.mockClear();
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();

    unmount();
    vi.advanceTimersByTime(SESSION_SAVE_INTERVAL_MS);

    expect(api.save).not.toHaveBeenCalled();
  });

  it("saves on the way out, whatever the interval says", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    api.save.mockClear();
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 60_000, playOrder: null };

    window.dispatchEvent(new Event("pagehide"));

    expect(api.save).toHaveBeenCalled();
  });

  it("saves when the tab is hidden, which on a phone is the last moment it gets", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    api.save.mockClear();
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 60_000, playOrder: null };
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });

    document.dispatchEvent(new Event("visibilitychange"));

    expect(api.save).toHaveBeenCalled();
  });

  it("does not save merely because the tab came back into view", () => {
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    api.save.mockClear();
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 60_000, playOrder: null };
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });

    document.dispatchEvent(new Event("visibilitychange"));

    expect(api.save).not.toHaveBeenCalled();
  });

  it("stops listening once the player unmounts", () => {
    const { unmount } = renderHook(() => usePlayerSessionSync());

    unmount();
    store.snapshotOf = { trackIds: ["a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    window.dispatchEvent(new Event("pagehide"));

    expect(api.save).not.toHaveBeenCalled();
    expect(store.listeners.size).toBe(0);
  });
});

describe("keeping whole saves in order", () => {
  function changeQueueTo(trackIds: string[]): void {
    store.snapshotOf = { trackIds, currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
  }

  it("sends one whole save at a time, and the one held back carries the newest queue", () => {
    api.settleSaves = false;
    renderHook(() => usePlayerSessionSync());

    changeQueueTo(["a", "b", "c"]);
    changeQueueTo(["a", "c"]);
    changeQueueTo(["a", "x", "c"]);
    expect(api.save).toHaveBeenCalledTimes(1);

    api.save.mock.calls[0]?.[1].onSuccess({ queueRevision: "q1" });

    expect(api.save).toHaveBeenCalledTimes(2);
    expect(api.save.mock.lastCall?.[0]).toMatchObject({ trackIds: ["a", "x", "c"] });
  });

  it("does not take the revision of a save that a newer one is already waiting to replace", () => {
    api.settleSaves = false;
    vi.useFakeTimers();
    renderHook(() => usePlayerSessionSync());
    changeQueueTo(["a", "b"]);
    changeQueueTo(["a", "c"]);

    api.save.mock.calls[0]?.[1].onSuccess({ queueRevision: "stale" });
    vi.advanceTimersByTime(SESSION_SAVE_INTERVAL_MS + 1);
    store.snapshotOf = { ...store.snapshotOf, positionMs: 60_000 };
    publish();
    api.save.mock.calls[1]?.[1].onSuccess({ queueRevision: "q2" });

    expect(api.position).not.toHaveBeenCalled();
    expect(api.save).toHaveBeenCalledTimes(3);
    expect(api.save.mock.lastCall?.[0]).toMatchObject({ trackIds: ["a", "c"], positionMs: 60_000 });
  });

  it("lets the held-back save through when the one in flight fails", () => {
    api.settleSaves = false;
    renderHook(() => usePlayerSessionSync());
    changeQueueTo(["a", "b"]);
    changeQueueTo(["a", "c"]);

    api.save.mock.calls[0]?.[1].onError();

    expect(api.save).toHaveBeenCalledTimes(2);
    expect(api.save.mock.lastCall?.[0]).toMatchObject({ trackIds: ["a", "c"] });
  });
});

describe("reporting where the listener is without resending the queue", () => {
  function serverNamesTheSavedQueue(queueRevision: string | null): void {
    api.save.mock.lastCall?.[1].onSuccess({ queueRevision });
  }

  function serverAnswersThePosition(saved: boolean): void {
    api.position.mock.lastCall?.[1].onSuccess({ saved });
  }

  function playingASavedQueue(): void {
    vi.useFakeTimers();
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a", "b"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();
    serverNamesTheSavedQueue("q7");
  }

  function driftPastTheInterval(positionMs: number): void {
    vi.advanceTimersByTime(SESSION_SAVE_INTERVAL_MS + 1);
    store.snapshotOf = { ...store.snapshotOf, positionMs };
    publish();
  }

  it("sends the pointer and the revision of the saved queue, not the queue", () => {
    playingASavedQueue();

    driftPastTheInterval(60_000);

    expect(api.position).toHaveBeenCalledWith(
      { queueRevision: "q7", currentTrackId: "a", positionMs: 60_000 },
      expect.anything()
    );
    expect(api.save).toHaveBeenCalledTimes(1);
  });

  it("resends the whole queue when only its play order changed, since a pointer report cannot carry it", () => {
    playingASavedQueue();

    store.snapshotOf = { ...store.snapshotOf, playOrder: ["b", "a"] };
    publish();

    expect(api.save).toHaveBeenCalledTimes(2);
    expect(api.save.mock.lastCall?.[0]).toMatchObject({ trackIds: ["a", "b"], playOrder: ["b", "a"] });
    expect(api.position).not.toHaveBeenCalled();
  });

  it("reports a move to another track of the same queue straight away, still without the queue", () => {
    playingASavedQueue();

    store.snapshotOf = { trackIds: ["a", "b"], currentTrackId: "b", positionMs: 0, playOrder: null };
    publish();

    expect(api.position).toHaveBeenCalledWith(
      { queueRevision: "q7", currentTrackId: "b", positionMs: 0 },
      expect.anything()
    );
    expect(api.save).toHaveBeenCalledTimes(1);
  });

  it("keeps reporting against the same revision while the server accepts it", () => {
    playingASavedQueue();
    driftPastTheInterval(60_000);
    serverAnswersThePosition(true);

    driftPastTheInterval(120_000);

    expect(api.position).toHaveBeenCalledTimes(2);
    expect(api.position.mock.lastCall?.[0]).toEqual({ queueRevision: "q7", currentTrackId: "a", positionMs: 120_000 });
    expect(api.save).toHaveBeenCalledTimes(1);
  });

  it("sends the whole queue while the server has not yet named the one it saved", () => {
    vi.useFakeTimers();
    renderHook(() => usePlayerSessionSync());
    store.snapshotOf = { trackIds: ["a", "b"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();

    driftPastTheInterval(60_000);

    expect(api.save).toHaveBeenCalledTimes(2);
    expect(api.position).not.toHaveBeenCalled();
  });

  it("sends the whole queue when its order changed, whatever revision it holds", () => {
    playingASavedQueue();

    store.snapshotOf = { trackIds: ["b", "a"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();

    expect(api.save).toHaveBeenCalledTimes(2);
    expect(api.save.mock.lastCall?.[0].trackIds).toEqual(["b", "a"]);
    expect(api.position).not.toHaveBeenCalled();
  });

  it("forgets the revision while a changed queue is on its way, so a position in between still carries the queue", () => {
    playingASavedQueue();
    store.snapshotOf = { trackIds: ["a", "b", "c"], currentTrackId: "a", positionMs: 0, playOrder: null };
    publish();

    driftPastTheInterval(60_000);

    expect(api.save).toHaveBeenCalledTimes(3);
    expect(api.position).not.toHaveBeenCalled();
  });

  it("sends the whole queue when the server refuses the position, because the saved queue is no longer this one", () => {
    playingASavedQueue();
    driftPastTheInterval(60_000);

    serverAnswersThePosition(false);

    expect(api.save).toHaveBeenCalledTimes(2);
    expect(api.save.mock.lastCall?.[0]).toEqual({
      trackIds: ["a", "b"],
      autoplayTrackIds: [],
      currentTrackId: "a",
      positionMs: 60_000,
      playOrder: null,
    });
  });

  it("writes nothing after a refusal once another device holds the sound, whose session is the one that counts", () => {
    playingASavedQueue();
    driftPastTheInterval(60_000);
    store.snapshot = sessionState({
      remote: {
        deviceId: "kitchen",
        deviceName: "Kitchen",
        confirmed: true,
        playing: true,
        track: null,
        positionSeconds: 0,
        shuffle: false,
        repeat: "off",
        volume: 1,
        muted: false,
        transcoding: false,
        updatedAt: Date.now(),
      },
    });

    serverAnswersThePosition(false);

    expect(api.save).toHaveBeenCalledTimes(1);
  });

  it("reports against the revision of the session it restored, so a reload does not resend the queue", () => {
    api.session = {
      tracks: [savedTrack("a"), savedTrack("b")],
      autoplayTrackIds: [],
      currentTrackId: "a",
      positionMs: 0,
      resumedFrom: null,
      queueRevision: "q1",
      playOrder: null,
    };
    renderHook(() => usePlayerSessionSync());

    store.snapshotOf = { trackIds: ["a", "b"], currentTrackId: "a", positionMs: 60_000, playOrder: null };
    publish();

    expect(api.position).toHaveBeenCalledWith(
      { queueRevision: "q1", currentTrackId: "a", positionMs: 60_000 },
      expect.anything()
    );
    expect(api.save).not.toHaveBeenCalled();
  });
});
