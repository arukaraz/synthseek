import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LIVE_CONNECT_TIMEOUT_MS, LIVE_STALL_TIMEOUT_MS, LIVE_WATCH_INTERVAL_MS, NO_GAIN_FACTOR } from "../constants";
import type { LiveEngineCallbacks } from "../types";

const graph = vi.hoisted(() => ({
  attachGraph: vi.fn(),
  resumeGraph: vi.fn(),
  setTrackGain: vi.fn(),
  setListenerVolume: vi.fn(() => true),
}));

vi.mock("../audio-graph", () => graph);

class FakeAudio extends EventTarget {
  preload = "";
  crossOrigin: string | null = null;
  src = "";
  volume = 1;
  muted = false;
  currentTime = 0;
  paused = true;
  error: { code: number } | null = null;
  readonly load = vi.fn();
  readonly pause = vi.fn(() => {
    this.paused = true;
  });
  readonly removeAttribute = vi.fn((name: string) => {
    if (name === "src") this.src = "";
  });
  readonly play = vi.fn(() => {
    this.paused = false;
    return Promise.resolve();
  });
}

let node: FakeAudio;

function callbacks(): LiveEngineCallbacks {
  return { onPlaying: vi.fn(), onPaused: vi.fn(), onFailure: vi.fn() };
}

async function freshEngine(): Promise<{ engine: typeof import("../live-engine"); heard: LiveEngineCallbacks }> {
  vi.resetModules();
  const engine = await import("../live-engine");
  const heard = callbacks();
  engine.connectLive(heard);
  return { engine, heard };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  node = new FakeAudio();
  vi.stubGlobal(
    "Audio",
    class {
      constructor() {
        return node;
      }
    }
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("opening a live connection", () => {
  it("sends the session cookie, joins the shared graph at neutral gain and plays the address it was given", async () => {
    const { engine } = await freshEngine();

    engine.openLive("/api/v1/internet-radio/s1/stream?connection=a", 0.5, false);

    expect(node.crossOrigin).toBe("use-credentials");
    expect(node.src).toBe("/api/v1/internet-radio/s1/stream?connection=a");
    expect(graph.attachGraph).toHaveBeenCalledWith(node);
    expect(graph.setTrackGain).toHaveBeenCalledWith(node, NO_GAIN_FACTOR, true);
    expect(graph.resumeGraph).toHaveBeenCalled();
    expect(node.play).toHaveBeenCalledTimes(1);
  });

  it("reports sound once the element starts playing", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);

    node.dispatchEvent(new Event("playing"));

    expect(heard.onPlaying).toHaveBeenCalledTimes(1);
  });

  it("empties the element when closed, and stays silent about it afterwards", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);

    engine.closeLive();
    node.error = { code: 4 };
    node.dispatchEvent(new Event("error"));

    expect(node.src).toBe("");
    expect(node.load).toHaveBeenCalled();
    expect(heard.onFailure).not.toHaveBeenCalled();
  });
});

describe("telling a failure from a pause", () => {
  it("fails on an element error that carries an error, and ignores one that does not", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);

    node.dispatchEvent(new Event("error"));
    expect(heard.onFailure).not.toHaveBeenCalled();

    node.error = { code: 2 };
    node.dispatchEvent(new Event("error"));
    expect(heard.onFailure).toHaveBeenCalledTimes(1);
  });

  it("fails when the stream ends, since a live stream never should", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);

    node.dispatchEvent(new Event("ended"));

    expect(heard.onFailure).toHaveBeenCalledTimes(1);
  });

  it("reports a real pause, and ignores a pause event the element has already left", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);

    node.paused = false;
    node.dispatchEvent(new Event("pause"));
    expect(heard.onPaused).not.toHaveBeenCalled();

    node.paused = true;
    node.dispatchEvent(new Event("pause"));
    expect(heard.onPaused).toHaveBeenCalledTimes(1);
  });
});

describe("the watchdog", () => {
  it("gives up on a connection that never produces sound", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);

    vi.advanceTimersByTime(LIVE_CONNECT_TIMEOUT_MS - LIVE_WATCH_INTERVAL_MS);
    expect(heard.onFailure).not.toHaveBeenCalled();

    vi.advanceTimersByTime(LIVE_WATCH_INTERVAL_MS * 2);
    expect(heard.onFailure).toHaveBeenCalledTimes(1);
  });

  it("gives up on a stream whose clock stopped advancing", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);
    node.currentTime = 4;
    node.dispatchEvent(new Event("playing"));

    vi.advanceTimersByTime(LIVE_STALL_TIMEOUT_MS + LIVE_WATCH_INTERVAL_MS);

    expect(heard.onFailure).toHaveBeenCalledTimes(1);
  });

  it("does not fire when a hidden tab checks late but the audio kept advancing", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);
    node.dispatchEvent(new Event("playing"));

    vi.setSystemTime(Date.now() + 60_000);
    node.currentTime = 60;
    vi.advanceTimersByTime(LIVE_WATCH_INTERVAL_MS);

    expect(heard.onFailure).not.toHaveBeenCalled();
  });

  it("does fire at that same late check when the audio did not advance", async () => {
    const { engine, heard } = await freshEngine();
    engine.openLive("/a", 1, false);
    node.dispatchEvent(new Event("playing"));

    vi.setSystemTime(Date.now() + 60_000);
    vi.advanceTimersByTime(LIVE_WATCH_INTERVAL_MS);

    expect(heard.onFailure).toHaveBeenCalledTimes(1);
  });
});
