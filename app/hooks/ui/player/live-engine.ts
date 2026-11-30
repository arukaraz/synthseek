import { attachGraph, resumeGraph, setListenerVolume, setTrackGain } from "./audio-graph";
import { LIVE_CONNECT_TIMEOUT_MS, LIVE_STALL_TIMEOUT_MS, LIVE_WATCH_INTERVAL_MS, NO_GAIN_FACTOR } from "./constants";
import type { LiveEngineCallbacks } from "./types";

interface Watch {
  startedAt: number;
  sounding: boolean;
  lastTime: number;
  lastAdvanceAt: number;
}

let element: HTMLAudioElement | null = null;
let callbacks: LiveEngineCallbacks | null = null;
let open = false;
let generation = 0;
let watch: Watch | null = null;
let watcher: ReturnType<typeof setInterval> | undefined;
let listener = { volume: 1, muted: false };

function applyElementVolume(node: HTMLAudioElement): void {
  node.volume = Math.min(1, Math.max(0, listener.volume));
  node.muted = listener.muted;
}

function stopWatching(): void {
  clearInterval(watcher);
  watcher = undefined;
  watch = null;
}

function release(node: HTMLAudioElement): void {
  open = false;
  generation += 1;
  stopWatching();
  node.pause();
  node.removeAttribute("src");
  node.load();
}

function fail(node: HTMLAudioElement): void {
  if (!open) return;
  release(node);
  callbacks?.onFailure();
}

function check(): void {
  const node = element;
  if (!open || node === null || watch === null) return;
  const now = Date.now();
  if (!watch.sounding) {
    if (now - watch.startedAt >= LIVE_CONNECT_TIMEOUT_MS) fail(node);
    return;
  }
  if (node.currentTime > watch.lastTime) {
    watch.lastTime = node.currentTime;
    watch.lastAdvanceAt = now;
    return;
  }
  if (now - watch.lastAdvanceAt >= LIVE_STALL_TIMEOUT_MS) fail(node);
}

function audioElement(): HTMLAudioElement {
  if (element !== null) return element;
  const created = new Audio();
  created.preload = "auto";
  created.crossOrigin = "use-credentials";
  created.addEventListener("playing", () => {
    if (!open || watch === null) return;
    watch.sounding = true;
    watch.lastTime = created.currentTime;
    watch.lastAdvanceAt = Date.now();
    callbacks?.onPlaying();
  });
  created.addEventListener("pause", () => {
    if (!open || !created.paused) return;
    release(created);
    callbacks?.onPaused();
  });
  created.addEventListener("ended", () => fail(created));
  created.addEventListener("error", () => {
    if (created.error !== null) fail(created);
  });
  element = created;
  return created;
}

function refusedPlay(node: HTMLAudioElement, expected: number): (error: unknown) => void {
  return (error) => {
    if (expected !== generation) return;
    if (error instanceof DOMException && error.name === "AbortError") return;
    fail(node);
  };
}

export function connectLive(next: LiveEngineCallbacks): void {
  callbacks = next;
}

export function openLive(url: string, volume: number, muted: boolean): void {
  const node = audioElement();
  if (open) release(node);
  open = true;
  const current = ++generation;
  watch = { startedAt: Date.now(), sounding: false, lastTime: 0, lastAdvanceAt: Date.now() };
  clearInterval(watcher);
  watcher = setInterval(check, LIVE_WATCH_INTERVAL_MS);
  node.src = url;
  applyLiveVolume(volume, muted);
  attachGraph(node);
  setTrackGain(node, NO_GAIN_FACTOR, true);
  resumeGraph();
  node.load();
  void node.play().catch(refusedPlay(node, current));
}

export function closeLive(): void {
  if (!open || element === null) return;
  release(element);
}

export function applyLiveVolume(volume: number, muted: boolean): void {
  listener = { volume, muted };
  if (setListenerVolume(volume, muted)) return;
  if (element !== null) applyElementVolume(element);
}
