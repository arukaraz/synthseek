"use client";

import { closeMiniWindow, nextRepeat, openMiniWindow, restorablePlayerMode, shouldRestart } from "@components/Player";
import type {
  CompressorPresetId,
  EqualizerPresetRef,
  PlayerMode,
  PlayerNoticeTone,
  PlayerTrack,
  PlayerTransition,
} from "@components/Player";
import { artworkProxySrc } from "@utils/artworkProxy";

import {
  COMPRESSOR_PRESETS,
  COMPRESSOR_STORAGE_KEY,
  EARLY_SKIP_SECONDS,
  CONVERSION_STORAGE_KEY,
  EQUALIZER_PRESETS,
  EQUALIZER_PRESETS_STORAGE_KEY,
  EQUALIZER_STORAGE_KEY,
  FAILURES_FORGIVEN_AFTER_SECONDS,
  MAX_CONSECUTIVE_FAILURES,
  MIRROR_STALE_MS,
  MIRROR_TICK_MS,
  MODE_STORAGE_KEY,
  NO_PANEL_OPEN,
  SKIP_DELAY_MS,
  TRANSITION_STORAGE_KEY,
  VOLUME_STORAGE_KEY,
} from "./constants";
import { announce } from "./announce";
import { recordFailure, recordHandOverFailed, recordUpcoming, recordUserSkip } from "./diagnostics";
import { setCompressor, setEqualizerGains, setEqualizerPreamp } from "./audio-graph";
import { defaultCompressor, restorableCompressor, steppedCompressorValue } from "./compressor";
import { defaultConversion, restorableConversion, streamConversionFor } from "./conversion";
import {
  applyVolume,
  cancelPrime,
  canPlayMime,
  connectEngine,
  crossfadeTo,
  loadAndPlay,
  loadAt,
  pause,
  prime,
  primedUrl,
  resume,
  seek,
  setActiveTrackGain,
  stop,
} from "./engine";
import {
  appliedEqualizerGains,
  flatEqualizer,
  presetNameFrom,
  restorableEqualizer,
  restorableEqualizerPresets,
  steppedGainDb,
  withCustomPreset,
} from "./equalizer";
import { gainFactorFor, loudnessModeFor } from "./loudness";
import {
  asPlayedFrom,
  autoplayIdsAmong,
  failedSourcesFor,
  fallbackSourceFor,
  requestedSourceFor,
  insertAfterCurrent,
  insertBeforeAutoplay,
  isMirroring,
  mirroredPositionSeconds,
  needsConversion,
  nextIndexIn,
  playingSourceOf,
  previousIndexIn,
  queueWindow,
  resolveQueueAdditions,
  shuffledOrder,
  shuffleFrom,
  streamUrlFor,
  upcomingOrder,
  upcomingPositionsOf,
  withoutQueueIndex,
  withoutQueuePositions,
  withoutRepeats,
} from "./helpers";
import { applyLiveVolume } from "./live-engine";
import { createLiveSession } from "./live-session";
import { clearMediaSession, publishMediaSession, publishPlaybackState, publishPosition } from "./media-session";
import { silenceOf } from "./silence";
import {
  defaultTransition,
  fadeAllowed,
  primeDue,
  restorableTransition,
  sameTransition,
  steppedTransitionSeconds,
  transitionFadeSeconds,
} from "./transition";
import type {
  CompressorParam,
  CompressorSettings,
  ConversionSettings,
  EngineFailureDetail,
  EqualizerCustomPreset,
  EqualizerSettings,
  LoudnessMode,
  LoudnessPreferences,
  PlayerFailureReason,
  PlayerSessionState,
  LiveStation,
  PlayerUpcomingStage,
  QueueAddOutcome,
  RemotePlayback,
  SessionSnapshot,
  StreamConversion,
} from "./types";

const listeners = new Set<() => void>();

let state: PlayerSessionState = {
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
  equalizer: flatEqualizer(),
  equalizerPresets: [],
  compressor: defaultCompressor(),
  conversion: defaultConversion(),
  transition: defaultTransition(),
  modesOpen: false,
  queueOpen: false,
  roomOpen: false,
  mode: "normal",
  lyricsOpen: false,
  fullscreen: false,
  consecutiveFailures: 0,
  started: false,
  halt: null,
  sourceChoice: null,
  failedSources: null,
  live: null,
};

export const EMPTY_STATE: PlayerSessionState = state;

let mirrorTimer: ReturnType<typeof setInterval> | undefined;
let skipTimer: ReturnType<typeof setTimeout> | undefined;
let soundingSince: { trackId: string; positionSeconds: number } | null = null;
let connected = false;
let playRequested = true;
let loudness: LoudnessPreferences = { enabled: true, preAmpDb: 0 };
let activeLoudnessMode: LoudnessMode = "track";

function publish(next: Partial<PlayerSessionState>): void {
  const leavingLive = state.live !== null && next.queue !== undefined && next.queue.length > 0;
  if (leavingLive) liveSession.release();
  state = { ...state, ...next, ...(leavingLive ? { live: null } : {}) };
  listeners.forEach((listener) => listener());
}

function haltTracks(): void {
  clearTimeout(skipTimer);
  playRequested = false;
  stop();
}

const liveSession = createLiveSession({
  read: () => state,
  write: publish,
  prepare: () => {
    silenceOtherAudio();
    if (state.remote !== null) actions.forgetRemote();
    actions.clearQueue();
    haltTracks();
  },
  handlers: () => ({
    play: () => {
      if (state.live?.status === "stopped" || state.live?.status === "failed") liveSession.toggle();
    },
    pause: () => liveSession.stop(),
    stop: () => liveSession.stop(),
    next: () => liveSession.move(1),
    previous: () => liveSession.move(-1),
  }),
});

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): PlayerSessionState {
  return state;
}

export function currentTrack(): PlayerTrack | null {
  return state.queue[state.index] ?? null;
}

function tickMirror(): void {
  if (state.remote !== null && state.remote.playing && Date.now() - state.remote.updatedAt > MIRROR_STALE_MS) {
    actions.forgetRemote();
    return;
  }
  publish({});
}

function silenceOtherAudio(): void {
  if (typeof document === "undefined") return;
  for (const element of document.querySelectorAll<HTMLMediaElement>("audio, video")) {
    if (!element.paused) element.pause();
  }
}

function notify(text: string, tone: PlayerNoticeTone): void {
  announce({ text, tone });
}

function ensureConnected(): void {
  if (connected) return;
  connected = true;
  connectEngine({
    onProgress: (positionSeconds, durationSeconds) => {
      const elapsed = state.offsetSeconds + positionSeconds;
      const total = state.offsetSeconds > 0 ? state.durationSeconds : durationSeconds || state.durationSeconds;
      publish({ positionSeconds: elapsed, durationSeconds: total });
      publishPosition(total, elapsed, state.playing);
      maintainPrime(elapsed, total);
      forgiveFailuresOnceSounding(elapsed);
    },
    onEnded: () => {
      soundingSince = null;
      if (state.consecutiveFailures > 0) publish({ consecutiveFailures: 0 });
      advance(true);
    },
    onHandoff: (url) => adoptHandoff(url),
    onPlayingChange: (playing) => {
      const track = currentTrack();
      if (playing && track !== null && soundingSince?.trackId !== track.id) {
        soundingSince = { trackId: track.id, positionSeconds: state.positionSeconds };
      }
      publish({ playing, armed: state.armed || playing });
      if (state.started && state.halt !== "stopped") publishPlaybackState(playing);
    },
    onLoadingChange: (loading) => publish({ loading }),
    onFailure: (reason, detail) => handleFailure(reason, detail),
    onUpcomingRefused: (stage, detail) => recordUpcomingRefused(stage, detail),
  });
}

function recordUpcomingRefused(stage: PlayerUpcomingStage, detail: EngineFailureDetail): void {
  const next = automaticNextIndex();
  if (stage === "prime") recordUpcoming(next === null ? null : (state.queue[next] ?? null), 0, stage, detail);
  else recordUpcoming(currentTrack(), state.positionSeconds, stage, detail);
}

function sourceFor(track: PlayerTrack): string | null {
  return requestedSourceFor(track, state.sourceChoice);
}

function conversionFor(track: PlayerTrack): StreamConversion | null {
  const played = asPlayedFrom(track, playingSourceOf(track, state.sourceChoice));
  return streamConversionFor(played, needsConversion(played.format, canPlayMime), state.conversion);
}

function streamUrlOf(track: PlayerTrack, conversion: StreamConversion | null, fromSeconds: number): string {
  return streamUrlFor(track.id, conversion, fromSeconds, sourceFor(track));
}

function skipFadeSeconds(target: PlayerTrack): number {
  if (!state.playing) return 0;
  return fadeAllowed(transitionFadeSeconds(state.transition), state.durationSeconds, target.durationSeconds);
}

function playsLocalFile(track: PlayerTrack): boolean {
  return sourceFor(track) === null && conversionFor(track) === null;
}

function leadingSilenceSecondsOf(track: PlayerTrack): number {
  if (!playsLocalFile(track)) return 0;
  return silenceOf(track.id)?.leadingSeconds ?? 0;
}

function audibleEndOf(track: PlayerTrack, durationSeconds: number, fadeSeconds: number): number | null {
  if (state.transcoding || !playsLocalFile(track)) return null;
  const silence = silenceOf(track.id);
  if (silence === null || silence.trailingSeconds <= 0) return null;
  const end = durationSeconds - silence.trailingSeconds;
  return end > silence.leadingSeconds + fadeSeconds ? end : null;
}

export function silenceCandidates(): string[] {
  if (transitionFadeSeconds(state.transition) <= 0 || !state.started || isMirroring(state)) return [];
  const next = automaticNextIndex();
  const candidates = [state.queue[state.index], next === null ? undefined : state.queue[next]];
  return candidates
    .filter((track): track is PlayerTrack => track !== undefined && playsLocalFile(track))
    .map((track) => track.id);
}

function playAt(index: number, fromSeconds = 0, fadeSeconds = 0): void {
  const track = state.queue[index];
  if (track === undefined) return;
  ensureConnected();
  silenceOtherAudio();
  clearInterval(mirrorTimer);
  clearTimeout(skipTimer);
  const conversion = conversionFor(track);
  const converted = conversion !== null;
  const begin = fadeSeconds > 0 && fromSeconds === 0 ? leadingSilenceSecondsOf(track) : fromSeconds;
  publish({
    remote: null,
    index,
    positionSeconds: begin,
    durationSeconds: track.durationSeconds,
    scrubSeconds: null,
    started: true,
    halt: null,
    loading: true,
    transcoding: converted,
    offsetSeconds: converted ? fromSeconds : 0,
  });
  const url = streamUrlOf(track, conversion, fromSeconds);
  const start = converted ? 0 : begin;
  playRequested = true;
  if (fadeSeconds > 0) {
    const gainFactor = startLoudness(track, state.queue, state.shuffle, false);
    crossfadeTo(
      url,
      { seconds: fadeSeconds, curve: state.transition.curve, gainFactor },
      state.volume,
      state.muted,
      start
    );
  } else {
    startLoudness(track, state.queue, state.shuffle, true);
    loadAndPlay(url, state.volume, state.muted, start);
  }
  publishMediaSession(track, mediaHandlers());
}

function automaticNextIndex(): number | null {
  if (state.repeat === "one") return null;
  const next = nextIndexIn(state);
  if (next !== null) return next;
  if (state.repeat === "all" && state.queue.length > 0) return state.shuffle ? (state.shuffleOrder[0] ?? 0) : 0;
  return null;
}

function maintainPrime(positionSeconds: number, durationSeconds: number): void {
  if (!state.playing) return;
  const next = automaticNextIndex();
  const track = next === null ? undefined : state.queue[next];
  if (track === undefined) {
    cancelPrime();
    return;
  }
  const leaving = currentTrack();
  const url = streamUrlOf(track, conversionFor(track), 0);
  const fade = fadeAllowed(transitionFadeSeconds(state.transition), durationSeconds, track.durationSeconds);
  const leaveAtSeconds = fade > 0 && leaving !== null ? audibleEndOf(leaving, durationSeconds, fade) : null;
  if (!primeDue(positionSeconds, leaveAtSeconds ?? durationSeconds, fade)) {
    if (primedUrl() !== url) cancelPrime();
    return;
  }
  prime({
    url,
    gainFactor: gainFactorFor(track, activeLoudnessMode, loudness),
    fadeSeconds: fade,
    curve: state.transition.curve,
    leaveAtSeconds,
    enterAtSeconds: fade > 0 ? leadingSilenceSecondsOf(track) : 0,
  });
}

function adoptHandoff(url: string): void {
  const expected = automaticNextIndex();
  const matches = (index: number): boolean => {
    const track = state.queue[index];
    return track !== undefined && streamUrlOf(track, conversionFor(track), 0) === url;
  };
  const index = expected !== null && matches(expected) ? expected : state.queue.findIndex((_, at) => matches(at));
  const track = state.queue[index];
  if (track === undefined) {
    advance(true);
    return;
  }
  clearTimeout(skipTimer);
  publish({
    remote: null,
    index,
    positionSeconds: 0,
    durationSeconds: track.durationSeconds,
    scrubSeconds: null,
    started: true,
    halt: null,
    loading: false,
    transcoding: conversionFor(track) !== null,
    offsetSeconds: 0,
    consecutiveFailures: 0,
  });
  activeLoudnessMode = loudnessModeFor(state.queue, state.shuffle);
  publishMediaSession(track, mediaHandlers());
}

function armAt(queue: readonly PlayerTrack[], index: number, fromSeconds: number, order: number[]): void {
  const track = queue[index];
  if (track === undefined) return;
  ensureConnected();
  const conversion = conversionFor(track);
  const converted = conversion !== null;
  publish({
    queue,
    index,
    shuffleOrder: order,
    positionSeconds: fromSeconds,
    durationSeconds: track.durationSeconds,
    scrubSeconds: null,
    started: true,
    halt: null,
    playing: false,
    loading: false,
    transcoding: converted,
    offsetSeconds: converted ? fromSeconds : 0,
    consecutiveFailures: 0,
  });
  startLoudness(track, queue, state.shuffle, true);
  playRequested = false;
  loadAt(streamUrlOf(track, conversion, fromSeconds), converted ? 0 : fromSeconds, state.volume, state.muted);
  publishMediaSession(track, mediaHandlers());
}

function pausePlayback(): void {
  playRequested = false;
  pause();
}

function resumePlayback(): void {
  playRequested = true;
  if (state.halt !== null) publish({ halt: null });
  resume();
}

function stopPlayback(): void {
  haltTracks();
  publish({
    halt: "stopped",
    playing: false,
    loading: false,
    positionSeconds: 0,
    scrubSeconds: null,
    offsetSeconds: 0,
  });
  clearMediaSession();
}

function seekWithin(seconds: number): void {
  if (state.halt === "stopped") {
    publish({ positionSeconds: seconds, scrubSeconds: null });
    return;
  }
  if (state.transcoding) {
    playAt(state.index, seconds);
    return;
  }
  seek(seconds);
  publish({ positionSeconds: seconds, scrubSeconds: null, halt: null });
}

function advance(automatic: boolean): void {
  const messages = lastMessages;
  if (automatic && state.repeat === "one") {
    if (state.transcoding) {
      playAt(state.index, 0);
      return;
    }
    seek(0);
    resumePlayback();
    return;
  }
  const next = nextIndexIn(state);
  if (next === null) {
    if (state.repeat === "all" && state.queue.length > 0) {
      const first = state.shuffle ? (state.shuffleOrder[0] ?? 0) : 0;
      playAt(first, 0, automatic ? 0 : fadeTowards(first));
      return;
    }
    pausePlayback();
    publish({ playing: false, positionSeconds: state.durationSeconds, halt: "queueEnd" });
    publishPlaybackState(false);
    notify(messages.queueEnd, "info");
    return;
  }
  playAt(next, 0, automatic ? 0 : fadeTowards(next));
}

function fadeTowards(index: number): number {
  const target = state.queue[index];
  return target === undefined ? 0 : skipFadeSeconds(target);
}

function forgiveFailuresOnceSounding(positionSeconds: number): void {
  if (state.consecutiveFailures === 0 || soundingSince === null) return;
  if (soundingSince.trackId !== currentTrack()?.id) return;
  if (positionSeconds - soundingSince.positionSeconds < FAILURES_FORGIVEN_AFTER_SECONDS) return;
  publish({ consecutiveFailures: 0 });
}

function handleFailure(reason: PlayerFailureReason, detail: EngineFailureDetail): void {
  soundingSince = null;
  const messages = lastMessages;
  const track = currentTrack();
  if (track === null) return;
  const failureAt = { track, positionSeconds: state.positionSeconds, reason, detail };
  if (reason === "autoplay") {
    recordFailure(failureAt, "blocked", state.consecutiveFailures, { failed: null, next: null });
    publish({ playing: false, loading: false });
    notify(messages.autoplayBlocked, "warning");
    return;
  }

  const fallback = fallbackSourceFor(track, state.sourceChoice, state.failedSources);
  const failing = playingSourceOf(track, state.sourceChoice);
  if (fallback !== null && failing !== null) {
    recordFailure(failureAt, "fallback", state.consecutiveFailures, { failed: failing.key, next: fallback.key });
    clearTimeout(skipTimer);
    publish({
      sourceChoice: { trackId: track.id, source: fallback.key },
      failedSources: { trackId: track.id, sources: [...failedSourcesFor(track, state.failedSources), failing.key] },
      loading: false,
    });
    notify(messages.tryingSource(track.title, failing.key, fallback.key), "warning");
    if (playRequested) playAt(state.index, state.positionSeconds);
    else armAt(state.queue, state.index, state.positionSeconds, [...state.shuffleOrder]);
    return;
  }

  const failures = state.consecutiveFailures + 1;
  const outcome = failures >= MAX_CONSECUTIVE_FAILURES ? "stopped" : "skipped";
  recordFailure(failureAt, outcome, failures, { failed: failing?.key ?? null, next: null });
  publish({ consecutiveFailures: failures, loading: false, playing: false });
  if (failures >= MAX_CONSECUTIVE_FAILURES) {
    stop();
    publish({ started: false });
    notify(messages.tooManyFailures, "danger");
    return;
  }
  notify(messages.skipping(track.title), "danger");
  clearTimeout(skipTimer);
  skipTimer = setTimeout(() => advance(true), SKIP_DELAY_MS);
}

export interface PlayerMessages {
  skipping: (title: string) => string;
  tryingSource: (title: string, failedSource: string, nextSource: string) => string;
  resumedFrom: (client: string) => string;
  handOverFailed: (device: string) => string;
  deviceGone: string;
  queueEnd: string;
  autoplayBlocked: string;
  tooManyFailures: string;
}

let lastMessages: PlayerMessages = {
  skipping: (title) => title,
  tryingSource: (title) => title,
  resumedFrom: (client) => client,
  handOverFailed: (device) => device,
  deviceGone: "",
  queueEnd: "",
  autoplayBlocked: "",
  tooManyFailures: "",
};

let queueClearedHandler: (() => void) | null = null;
let earlySkipHandler: ((trackId: string) => void) | null = null;

export function setQueueClearedHandler(handler: (() => void) | null): void {
  queueClearedHandler = handler;
}

export function setEarlySkipHandler(handler: ((trackId: string) => void) | null): void {
  earlySkipHandler = handler;
}

function reportEarlySkip(): void {
  const current = state.queue[state.index];
  if (current && state.positionSeconds < EARLY_SKIP_SECONDS) earlySkipHandler?.(current.id);
}

export function setMessages(messages: PlayerMessages): void {
  lastMessages = messages;
}

export function setLoudnessPreferences(next: LoudnessPreferences): void {
  loudness = next;
  const track = currentTrack();
  setActiveTrackGain(track === null ? 1 : gainFactorFor(track, activeLoudnessMode, loudness));
}

export function setAutoplayPreference(enabled: boolean): void {
  if (state.autoplay === enabled) return;
  publish({ autoplay: enabled });
}

function startLoudness(track: PlayerTrack, queue: readonly PlayerTrack[], shuffle: boolean, apply: boolean): number {
  activeLoudnessMode = loudnessModeFor(queue, shuffle);
  const factor = gainFactorFor(track, activeLoudnessMode, loudness);
  if (apply) setActiveTrackGain(factor);
  return factor;
}

function persist(key: string, value: unknown): void {
  if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(value));
}

function applyEqualizer(next: EqualizerSettings): void {
  setEqualizerGains(appliedEqualizerGains(next));
  setEqualizerPreamp(next.enabled ? next.preampDb : 0);
}

function writeEqualizer(next: EqualizerSettings): void {
  publish({ equalizer: next });
  applyEqualizer(next);
  persist(EQUALIZER_STORAGE_KEY, next);
}

function writeEqualizerPresets(next: readonly EqualizerCustomPreset[]): void {
  publish({ equalizerPresets: next });
  persist(EQUALIZER_PRESETS_STORAGE_KEY, next);
}

function writeCompressor(next: CompressorSettings): void {
  publish({ compressor: next });
  setCompressor(next);
  persist(COMPRESSOR_STORAGE_KEY, next);
}

function reloadCurrentTrack(): void {
  if (!state.started || state.halt === "stopped") return;
  if (state.playing) {
    playAt(state.index, state.positionSeconds);
    return;
  }
  armAt(state.queue, state.index, state.positionSeconds, [...state.shuffleOrder]);
}

function mediaHandlers(): {
  play: () => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  seekTo: (seconds: number) => void;
} {
  return {
    play: () => actions.togglePlay(),
    pause: () => actions.togglePlay(),
    stop: () => actions.stop(),
    next: () => advance(false),
    previous: () => actions.previous(),
    seekTo: (seconds) => actions.seekTo(seconds),
  };
}

export function sessionSnapshot(): SessionSnapshot {
  return {
    trackIds: state.queue.map((track) => track.id),
    autoplayTrackIds: state.queue.filter((track) => state.autoplayIds.has(track.id)).map((track) => track.id),
    currentTrackId: currentTrack()?.id ?? null,
    positionMs: Math.max(0, Math.round(state.positionSeconds * 1000)),
    playOrder: state.shuffle ? state.shuffleOrder.flatMap((index) => state.queue[index]?.id ?? []) : null,
  };
}

export const actions = {
  restoreSession(
    tracks: readonly PlayerTrack[],
    currentTrackId: string | null,
    positionSeconds: number,
    resumedFrom: string | null,
    autoplayTrackIds: readonly string[],
    playOrder: readonly string[] | null
  ): void {
    if (state.started || state.live !== null || tracks.length === 0) return;
    const found = tracks.findIndex((track) => track.id === currentTrackId);
    const index = Math.max(0, found);
    const track = tracks[index];
    if (track === undefined) return;
    const resumeAt = found < 0 ? 0 : Math.min(positionSeconds, track.durationSeconds);
    const autoplayIds = autoplayIdsAmong(tracks, autoplayTrackIds);
    const { shuffle, shuffleOrder } = shuffleFrom(tracks, playOrder);
    publish({ autoplayIds, shuffle });
    armAt(tracks, index, resumeAt, shuffleOrder);
    if (resumedFrom !== null) notify(lastMessages.resumedFrom(resumedFrom), "info");
  },
  takeOver(
    tracks: readonly PlayerTrack[],
    currentTrackId: string | null,
    positionSeconds: number,
    autoplayTrackIds: readonly string[],
    playOrder: readonly string[] | null
  ): void {
    if (tracks.length === 0) return;
    const found = tracks.findIndex((track) => track.id === currentTrackId);
    const index = Math.max(0, found);
    const autoplayIds = autoplayIdsAmong(tracks, autoplayTrackIds);
    publish({
      queue: tracks,
      ...shuffleFrom(tracks, playOrder),
      autoplayIds,
      consecutiveFailures: 0,
      started: false,
    });
    playAt(index, found < 0 ? 0 : positionSeconds);
  },
  playQueue(tracks: readonly PlayerTrack[], startIndex: number): void {
    if (tracks.length === 0) return;
    const { queue, index } = queueWindow(tracks, startIndex);
    const autoplayIds = new Set<string>();
    const order = state.shuffle ? shuffledOrder(queue, index, autoplayIds) : [];
    publish({ queue, shuffleOrder: order, autoplayIds, consecutiveFailures: 0 });
    playAt(index);
  },
  playShuffled(tracks: readonly PlayerTrack[]): void {
    if (tracks.length === 0) return;
    const { queue, index } = queueWindow(tracks, Math.floor(Math.random() * tracks.length));
    const autoplayIds = new Set<string>();
    publish({
      queue,
      shuffle: true,
      shuffleOrder: shuffledOrder(queue, index, autoplayIds),
      autoplayIds,
      consecutiveFailures: 0,
    });
    playAt(index);
  },
  playStation(seed: PlayerTrack | null, tracks: readonly PlayerTrack[]): void {
    const offered = seed === null ? tracks : [seed, ...tracks];
    const queue = withoutRepeats(offered, [], offered.length);
    if (queue.length === 0) return;
    const autoplayIds = new Set(
      queue.filter((track) => seed === null || track.id !== seed.id).map((track) => track.id)
    );
    publish({
      queue,
      shuffleOrder: state.shuffle ? shuffledOrder(queue, 0, autoplayIds) : [],
      autoplayIds,
      consecutiveFailures: 0,
    });
    playAt(0);
  },
  addToQueue(tracks: readonly PlayerTrack[]): QueueAddOutcome {
    const additions = resolveQueueAdditions(state, tracks);
    if (additions.fresh.length === 0) return additions.outcome;

    const pruned = withoutQueuePositions(state, additions.dropped);
    const added = new Set(additions.fresh.map((track) => track.id));
    const autoplayIds = autoplayIdsAmong(
      pruned.queue,
      [...state.autoplayIds].filter((id) => !added.has(id))
    );
    if (state.queue.length === 0) {
      const queue = [...pruned.queue, ...additions.fresh];
      armAt(queue, 0, 0, state.shuffle ? shuffledOrder(queue, 0, autoplayIds) : []);
      return additions.outcome;
    }

    const placed = insertBeforeAutoplay({ ...state, ...pruned, autoplayIds }, additions.fresh);
    publish({
      queue: placed.queue,
      index: pruned.index,
      shuffleOrder: state.shuffle ? placed.shuffleOrder : [],
      autoplayIds,
    });
    return additions.outcome;
  },
  playNext(tracks: readonly PlayerTrack[]): QueueAddOutcome {
    for (const track of tracks) {
      if (track.id !== currentTrack()?.id) actions.removeTrackFromQueue(track.id);
    }
    const additions = resolveQueueAdditions(state, tracks);
    if (additions.fresh.length === 0) return additions.outcome;

    const pruned = withoutQueuePositions(state, additions.dropped);
    const added = new Set(additions.fresh.map((track) => track.id));
    const autoplayIds = autoplayIdsAmong(
      pruned.queue,
      [...state.autoplayIds].filter((id) => !added.has(id))
    );
    if (state.queue.length === 0) {
      const queue = [...pruned.queue, ...additions.fresh];
      armAt(queue, 0, 0, state.shuffle ? shuffledOrder(queue, 0, autoplayIds) : []);
      return additions.outcome;
    }

    const placed = insertAfterCurrent({ ...state, ...pruned, autoplayIds }, additions.fresh);
    publish({
      queue: placed.queue,
      index: pruned.index,
      shuffleOrder: state.shuffle ? placed.shuffleOrder : [],
      autoplayIds,
    });
    return additions.outcome;
  },
  moveUpcoming(trackId: string, toPosition: number): void {
    const tail = upcomingOrder(state).flatMap((index) => {
      const track = state.queue[index];
      return track === undefined ? [] : [track];
    });
    const from = tail.findIndex((track) => track.id === trackId);
    const moving = tail[from];
    if (moving === undefined) return;
    const without = tail.filter((_, at) => at !== from);
    const at = Math.min(Math.max(0, toPosition), without.length);
    actions.reorderQueue([...without.slice(0, at), moving, ...without.slice(at)]);
  },
  appendAutoplay(tracks: readonly PlayerTrack[]): QueueAddOutcome {
    const additions = resolveQueueAdditions(state, tracks);
    if (additions.fresh.length === 0 || state.queue.length === 0) return additions.outcome;

    const pruned = withoutQueuePositions(state, additions.dropped);
    const queue = [...pruned.queue, ...additions.fresh];
    const appended = additions.fresh.map((_, at) => pruned.queue.length + at);
    const autoplayIds = autoplayIdsAmong(queue, [...state.autoplayIds, ...additions.fresh.map((track) => track.id)]);
    publish({
      queue,
      index: pruned.index,
      shuffleOrder: state.shuffle ? [...pruned.shuffleOrder, ...appended] : [],
      autoplayIds,
    });
    return additions.outcome;
  },
  playStations(stations: readonly LiveStation[], index: number): void {
    liveSession.play(stations, index);
  },
  stopStation(): void {
    liveSession.end();
  },
  forgetStation(stationId: string): void {
    liveSession.forget(stationId);
  },
  setStationTitle(stationId: string, title: string | null): void {
    liveSession.setTitle(stationId, title);
  },
  togglePlay(): void {
    if (state.live !== null) {
      liveSession.toggle();
      return;
    }
    const track = currentTrack();
    if (track === null) return;
    if (!state.started) {
      playAt(state.index);
      return;
    }
    if (state.halt === "stopped") {
      playAt(state.index, state.positionSeconds);
      return;
    }
    if (state.playing) {
      pausePlayback();
      return;
    }
    const next = state.halt === "queueEnd" ? automaticNextIndex() : null;
    if (next !== null) {
      playAt(next);
      return;
    }
    resumePlayback();
  },
  stop(): void {
    if (state.live !== null) {
      liveSession.stop();
      return;
    }
    if (state.halt === "stopped" || currentTrack() === null) return;
    stopPlayback();
  },
  clearQueue(): void {
    if (state.queue.length === 0 || isMirroring(state)) return;
    haltTracks();
    publish({
      ...NO_PANEL_OPEN,
      queue: [],
      index: 0,
      shuffleOrder: [],
      autoplayIds: new Set<string>(),
      started: false,
      halt: null,
      playing: false,
      loading: false,
      positionSeconds: 0,
      durationSeconds: 0,
      scrubSeconds: null,
      offsetSeconds: 0,
      transcoding: false,
      consecutiveFailures: 0,
      sourceChoice: null,
      failedSources: null,
      fullscreen: false,
      lyricsOpen: false,
    });
    clearMediaSession();
    queueClearedHandler?.();
  },
  next(): void {
    if (state.live !== null) {
      liveSession.move(1);
      return;
    }
    reportEarlySkip();
    recordUserSkip(currentTrack(), state.positionSeconds, "next");
    advance(false);
  },
  jumpTo(index: number): void {
    playAt(index, 0, fadeTowards(index));
  },
  removeFromQueue(index: number): void {
    const removed = state.queue[index];
    if (index === state.index || removed === undefined) return;
    const autoplayIds = new Set(state.autoplayIds);
    autoplayIds.delete(removed.id);
    publish({
      queue: state.queue.filter((_, at) => at !== index),
      index: index < state.index ? state.index - 1 : state.index,
      shuffleOrder: state.shuffle ? withoutQueueIndex(state.shuffleOrder, index) : [],
      autoplayIds,
    });
  },
  removeTrackFromQueue(trackId: string): void {
    const positions = upcomingPositionsOf(state, trackId);
    if (positions.length === 0) return;
    const autoplayIds = new Set(state.autoplayIds);
    autoplayIds.delete(trackId);
    const pruned = withoutQueuePositions(state, positions);
    publish({ ...pruned, shuffleOrder: state.shuffle ? pruned.shuffleOrder : [], autoplayIds });
  },
  reorderQueue(tail: readonly PlayerTrack[]): void {
    if (tail.length === 0) return;
    if (state.shuffle) {
      const at = state.shuffleOrder.indexOf(state.index);
      const positions = tail.map((track) => state.queue.indexOf(track));
      if (at < 0 || positions.some((index) => index < 0)) return;
      publish({ shuffleOrder: [...state.shuffleOrder.slice(0, at + 1), ...positions] });
      return;
    }
    publish({ queue: [...state.queue.slice(0, state.index + 1), ...tail] });
  },
  previous(): void {
    if (state.live !== null) {
      liveSession.move(-1);
      return;
    }
    if (shouldRestart(state.positionSeconds)) {
      seekWithin(0);
      return;
    }
    const previous = previousIndexIn(state);
    if (previous === null) {
      seekWithin(0);
      return;
    }
    recordUserSkip(currentTrack(), state.positionSeconds, "previous");
    playAt(previous, 0, fadeTowards(previous));
  },
  seekTo(seconds: number): void {
    if (state.live !== null) return;
    seekWithin(seconds);
  },
  scrubTo(seconds: number | null): void {
    if (state.live !== null) return;
    publish({ scrubSeconds: seconds });
  },
  setVolume(volume: number): void {
    const clamped = Math.min(1, Math.max(0, volume));
    applyVolume(clamped, false);
    if (state.live !== null) applyLiveVolume(clamped, false);
    publish({ volume: clamped, muted: false });
    if (typeof window !== "undefined") window.localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
  },
  toggleMute(): void {
    const muted = !state.muted;
    applyVolume(state.volume, muted);
    if (state.live !== null) applyLiveVolume(state.volume, muted);
    publish({ muted });
  },
  toggleShuffle(): void {
    if (state.live !== null) return;
    const shuffle = !state.shuffle;
    publish({ shuffle, shuffleOrder: shuffle ? shuffledOrder(state.queue, state.index, state.autoplayIds) : [] });
  },
  cycleRepeat(): void {
    if (state.live !== null) return;
    publish({ repeat: nextRepeat(state.repeat) });
  },
  toggleChain(): void {
    publish({ chainVisible: !state.chainVisible });
  },
  toggleDevices(): void {
    if (state.live !== null) return;
    publish({ ...NO_PANEL_OPEN, devicesOpen: !state.devicesOpen });
  },
  toggleSettings(): void {
    publish({ ...NO_PANEL_OPEN, settingsOpen: !state.settingsOpen });
  },
  setEqualizerEnabled(enabled: boolean): void {
    writeEqualizer({ ...state.equalizer, enabled });
  },
  setEqualizerBand(band: number, gainDb: number): void {
    if (state.equalizer.gainsDb[band] === undefined) return;
    const gainsDb = state.equalizer.gainsDb.map((current, at) => (at === band ? steppedGainDb(gainDb) : current));
    writeEqualizer({ ...state.equalizer, gainsDb });
  },
  setEqualizerPreamp(preampDb: number): void {
    writeEqualizer({ ...state.equalizer, preampDb: steppedGainDb(preampDb) });
  },
  applyEqualizerPreset(preset: EqualizerPresetRef): void {
    if (preset.kind === "builtIn") {
      writeEqualizer({ ...state.equalizer, gainsDb: EQUALIZER_PRESETS[preset.id] });
      return;
    }
    const custom = state.equalizerPresets.find((entry) => entry.name === preset.name);
    if (custom === undefined) return;
    writeEqualizer({ ...state.equalizer, gainsDb: custom.gainsDb });
  },
  saveEqualizerPreset(rawName: string): void {
    const name = presetNameFrom(rawName);
    if (name === null) return;
    writeEqualizerPresets(withCustomPreset(state.equalizerPresets, { name, gainsDb: state.equalizer.gainsDb }));
  },
  deleteEqualizerPreset(name: string): void {
    if (!state.equalizerPresets.some((entry) => entry.name === name)) return;
    writeEqualizerPresets(state.equalizerPresets.filter((entry) => entry.name !== name));
  },
  setCompressorEnabled(enabled: boolean): void {
    writeCompressor({ ...state.compressor, enabled });
  },
  applyCompressorPreset(preset: CompressorPresetId): void {
    writeCompressor({ ...state.compressor, ...COMPRESSOR_PRESETS[preset] });
  },
  setCompressorParam(param: CompressorParam, value: number): void {
    writeCompressor({ ...state.compressor, [param]: steppedCompressorValue(param, value) });
  },
  setConversion(next: ConversionSettings): void {
    if (next.enabled === state.conversion.enabled && next.bitrateKbps === state.conversion.bitrateKbps) return;
    publish({ conversion: next });
    persist(CONVERSION_STORAGE_KEY, next);
    reloadCurrentTrack();
  },
  setSource(source: string): void {
    const track = currentTrack();
    if (track === null || !track.sources.some((entry) => entry.key === source)) return;
    if (playingSourceOf(track, state.sourceChoice)?.key === source) return;
    publish({ sourceChoice: { trackId: track.id, source } });
    reloadCurrentTrack();
  },
  setTransition(next: PlayerTransition): void {
    const settled: PlayerTransition = { ...next, seconds: steppedTransitionSeconds(next.seconds) };
    if (sameTransition(state.transition, settled)) return;
    publish({ transition: settled });
    persist(TRANSITION_STORAGE_KEY, settled);
  },
  toggleModes(): void {
    publish({ ...NO_PANEL_OPEN, modesOpen: !state.modesOpen });
  },
  toggleQueue(): void {
    if (state.live !== null) return;
    publish({ ...NO_PANEL_OPEN, queueOpen: !state.queueOpen, lyricsOpen: state.queueOpen && state.lyricsOpen });
  },
  toggleRoom(): void {
    if (state.live !== null) return;
    publish({ ...NO_PANEL_OPEN, roomOpen: !state.roomOpen });
  },
  selectMode(mode: PlayerMode): void {
    if (state.mode === "mini" && mode !== "mini") closeMiniWindow();
    if (mode === "mini") {
      void openMiniWindow(() => {
        if (state.mode === "mini") actions.selectMode("normal");
      }).then((opened) => {
        if (!opened && state.mode === "mini") actions.selectMode("normal");
      });
    }
    if (typeof window !== "undefined") window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    publish({ mode, modesOpen: false });
  },
  toggleFullscreen(): void {
    publish({
      fullscreen: !state.fullscreen,
      modesOpen: false,
      lyricsOpen: false,
      queueOpen: state.fullscreen ? false : state.queueOpen,
    });
  },
  openStage(): void {
    publish({ fullscreen: true, modesOpen: false, lyricsOpen: false });
  },
  openLyrics(): void {
    if (state.live !== null) return;
    publish({ fullscreen: true, lyricsOpen: true, queueOpen: false, devicesOpen: false, modesOpen: false });
  },
  toggleLyrics(): void {
    if (state.live !== null) return;
    publish({ lyricsOpen: !state.lyricsOpen, queueOpen: state.lyricsOpen && state.queueOpen, devicesOpen: false });
  },
  applyRemoteState(remote: RemotePlayback): void {
    if (state.live !== null) return;
    if (remote.playing) {
      pausePlayback();
      cancelPrime();
      clearMediaSession();
      clearInterval(mirrorTimer);
      mirrorTimer = setInterval(tickMirror, MIRROR_TICK_MS);
      publish({ remote, playing: false, started: true });
      return;
    }
    if (state.remote === null || state.remote.deviceId !== remote.deviceId) return;
    clearInterval(mirrorTimer);
    publish({ remote });
  },
  playHere(): boolean {
    const remote = state.remote;
    if (remote === null || remote.track === null) return false;
    const index = state.queue.findIndex((track) => track.id === remote.track?.id);
    if (index < 0) return false;
    const adopted =
      state.shuffle && state.shuffleOrder.length === state.queue.length && state.shuffleOrder.includes(index);
    const order = adopted ? state.shuffleOrder : shuffledOrder(state.queue, index, state.autoplayIds);
    publish({
      shuffle: remote.shuffle,
      shuffleOrder: remote.shuffle ? order : [],
      repeat: remote.repeat,
      volume: remote.volume,
      muted: remote.muted,
    });
    applyVolume(remote.volume, remote.muted);
    playAt(index, remote.playing ? mirroredPositionSeconds(remote, Date.now()) : remote.positionSeconds);
    return true;
  },
  expectRemote(patch: Partial<RemotePlayback>): void {
    const remote = state.remote;
    if (remote === null) return;
    const carried = patch.playing === undefined ? remote.positionSeconds : mirroredPositionSeconds(remote, Date.now());
    publish({ remote: { ...remote, positionSeconds: carried, updatedAt: Date.now(), ...patch } });
    if (patch.playing === true) {
      clearInterval(mirrorTimer);
      mirrorTimer = setInterval(tickMirror, MIRROR_TICK_MS);
    }
  },
  resync(): void {
    if (state.remote === null) return;
    clearInterval(mirrorTimer);
    if (state.remote.playing) mirrorTimer = setInterval(tickMirror, MIRROR_TICK_MS);
    publish({});
  },
  recoverUnconfirmedHandOver(deviceId: string): void {
    const remote = state.remote;
    if (remote === null || remote.deviceId !== deviceId || remote.confirmed) return;
    const index = state.queue.findIndex((track) => track.id === remote.track?.id);
    clearInterval(mirrorTimer);
    publish({ remote: null });
    recordHandOverFailed(remote.track, remote.positionSeconds, remote.deviceName);
    notify(lastMessages.handOverFailed(remote.deviceName), "warning");
    if (index < 0) return;
    playAt(index, remote.positionSeconds);
  },
  forgetRemote(): void {
    if (state.remote === null) return;
    clearInterval(mirrorTimer);
    publish({ remote: null });
  },
  adoptQueue(
    tracks: readonly PlayerTrack[],
    currentTrackId: string | null,
    autoplayTrackIds: readonly string[],
    playOrder: readonly string[] | null
  ): void {
    if (state.playing || state.live !== null || tracks.length === 0) return;
    const index = Math.max(
      0,
      tracks.findIndex((track) => track.id === currentTrackId)
    );
    const autoplayIds = autoplayIdsAmong(tracks, autoplayTrackIds);
    publish({
      queue: tracks,
      index,
      ...shuffleFrom(tracks, playOrder),
      autoplayIds,
      started: true,
      halt: state.halt === "stopped" ? "stopped" : null,
    });
  },
  resumeHere(): void {
    if (state.live !== null) {
      if (state.live.status === "stopped") liveSession.toggle();
      return;
    }
    if (state.playing) return;
    if (state.remote !== null) {
      clearInterval(mirrorTimer);
      publish({ remote: null });
    }
    actions.togglePlay();
  },
  announceDeviceGone(): void {
    notify(lastMessages.deviceGone, "warning");
  },
  pauseHere(): void {
    if (state.live !== null) {
      liveSession.stop();
      return;
    }
    if (!state.playing) return;
    pausePlayback();
  },
  restoreVolume(): void {
    if (typeof window === "undefined") return;
    const stored = Number(window.localStorage.getItem(VOLUME_STORAGE_KEY));
    if (!Number.isFinite(stored) || stored <= 0 || stored > 1) return;
    applyVolume(stored, state.muted);
    publish({ volume: stored });
  },
  restoreMode(): void {
    if (typeof window === "undefined") return;
    const stored = restorablePlayerMode(window.localStorage.getItem(MODE_STORAGE_KEY));
    if (stored === null) return;
    publish({ mode: stored });
  },
  restorePlaybackSettings(): void {
    if (typeof window === "undefined") return;
    const equalizer = restorableEqualizer(window.localStorage.getItem(EQUALIZER_STORAGE_KEY));
    if (equalizer !== null) {
      publish({ equalizer });
      applyEqualizer(equalizer);
    }
    const presets = restorableEqualizerPresets(window.localStorage.getItem(EQUALIZER_PRESETS_STORAGE_KEY));
    if (presets !== null) publish({ equalizerPresets: presets });
    const compressor = restorableCompressor(window.localStorage.getItem(COMPRESSOR_STORAGE_KEY));
    if (compressor !== null) {
      publish({ compressor });
      setCompressor(compressor);
    }
    const conversion = restorableConversion(window.localStorage.getItem(CONVERSION_STORAGE_KEY));
    if (conversion !== null) publish({ conversion });
    const transition = restorableTransition(window.localStorage.getItem(TRANSITION_STORAGE_KEY));
    if (transition !== null) publish({ transition });
  },
  artworkFor(track: PlayerTrack): string | null {
    return track.artworkUrl === null ? null : artworkProxySrc(track.artworkUrl);
  },
};
