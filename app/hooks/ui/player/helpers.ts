import type {
  PlayerQueueEntry,
  PlayerScrobbleLock,
  PlayerScrobbleState,
  PlayerSource,
  PlayerSourceOption,
  PlayerTone,
  PlayerTrack,
} from "@components/Player";
import type { QueuePresence } from "@components/ui/QueueAddButton";
import type { LibraryTrackItem } from "@hooks/api/queries/library/types";
import { playbackServerName } from "@utils/playback-servers";
import { isTextEntryTarget } from "@utils/text-entry";

import {
  AUTOPLAY_REFILL_BELOW,
  AUTOPLAY_SEED_LIMIT,
  DEVICE_HEARTBEAT_MS,
  LISTEN_DELTA_CEILING_SECONDS,
  LISTEN_FRACTION,
  LISTEN_MAX_SECONDS,
  LOCAL_SOURCE,
  LOSSLESS_FORMATS,
  MAX_QUEUE_TRACKS,
  DIALOG_OR_MENU_SELECTOR,
  PLAYBACK_MIME_BY_FORMAT,
  SESSION_POSITION_DRIFT_MS,
  TONES,
} from "./constants";
import type { PlaybackTrackSummary } from "@api/__generated__/types";

import type {
  FailedSources,
  ListenProgress,
  ListeningConnectionStatus,
  NowPlayingTrack,
  PlayerSessionState,
  QueueAddOutcome,
  RemotePlayback,
  ResumePoint,
  SessionSnapshot,
  SourceChoice,
  SourceCount,
  SourcePick,
  StreamConversion,
} from "./types";

export function toneFor(seed: string): PlayerTone {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 997;
  }
  return TONES[hash % TONES.length] ?? "primary";
}

function isLosslessFormat(format: string): boolean {
  return LOSSLESS_FORMATS.includes(format);
}

export function playerTrackFrom(item: LibraryTrackItem): PlayerTrack {
  const format = item.file_format ?? item.format;
  const bitrateKbps = item.file_bitrate ?? item.bitrate;
  return {
    id: item.id,
    title: item.title,
    artist: item.artist,
    album: item.albumName,
    albumId: item.album_id,
    durationSeconds: Math.round(item.duration_ms / 1000),
    format,
    bitrateKbps,
    lossless: isLosslessFormat(format),
    tone: toneFor(item.album_id),
    artworkUrl: item.albumArt,
    replayGain: item.replayGain,
    sources: item.sources.map((source) => ({
      key: source.key,
      format: source.format ?? format,
      bitrateKbps: source.bitrate ?? bitrateKbps,
    })),
  };
}

export function chosenSourceFor(track: PlayerTrack, choice: SourceChoice | null): string | null {
  if (choice === null || choice.trackId !== track.id) return null;
  return track.sources.some((source) => source.key === choice.source) ? choice.source : null;
}

export function requestedSourceFor(track: PlayerTrack, choice: SourceChoice | null): string | null {
  const chosen = chosenSourceFor(track, choice);
  if (chosen !== null) return chosen;
  const first = track.sources[0];
  return first === undefined || first.key === LOCAL_SOURCE ? null : first.key;
}

export function playingSourceOf(track: PlayerTrack, choice: SourceChoice | null): PlayerSource | null {
  const chosen = chosenSourceFor(track, choice);
  return track.sources.find((source) => source.key === chosen) ?? track.sources[0] ?? null;
}

export function sourceCountsOf(tracks: readonly PlayerTrack[]): SourceCount[] {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const track of tracks) {
    let after = -1;
    for (const { key } of track.sources) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      const at = order.indexOf(key);
      if (at >= 0) {
        after = at;
        continue;
      }
      after += 1;
      order.splice(after, 0, key);
    }
  }
  return order.map((key) => ({ key, count: counts.get(key) ?? 0 }));
}

export function queueFromSource(tracks: readonly PlayerTrack[], pick: SourcePick): PlayerTrack[] {
  const holds = (track: PlayerTrack): boolean => track.sources.some((source) => source.key === pick.source);
  return (pick.fillFromNext ? tracks : tracks.filter(holds)).map((track) => ({
    ...track,
    sources: [
      ...track.sources.filter((source) => source.key === pick.source),
      ...track.sources.filter((source) => source.key !== pick.source),
    ],
  }));
}

export function playableOnlyFrom(tracks: readonly PlayerTrack[], keys: readonly string[]): PlayerTrack[] {
  if (keys.length === 0) return [...tracks];
  return tracks.flatMap((track) => {
    const sources = track.sources.filter((source) => keys.includes(source.key));
    return sources.length === 0 ? [] : [{ ...track, sources }];
  });
}

export function failedSourcesFor(track: PlayerTrack, failed: FailedSources | null): readonly string[] {
  return failed !== null && failed.trackId === track.id ? failed.sources : [];
}

export function fallbackSourceFor(
  track: PlayerTrack,
  choice: SourceChoice | null,
  failed: FailedSources | null
): PlayerSource | null {
  const playing = playingSourceOf(track, choice)?.key ?? null;
  const tried = failedSourcesFor(track, failed);
  return track.sources.find((source) => source.key !== playing && !tried.includes(source.key)) ?? null;
}

export function sourceLabelFor(key: string, localLabel: string): string {
  return key === LOCAL_SOURCE ? localLabel : playbackServerName(key);
}

export function sourceOptionFrom(source: PlayerSource, localLabel: string, detail: string): PlayerSourceOption {
  return {
    key: source.key,
    label: sourceLabelFor(source.key, localLabel),
    detail,
    local: source.key === LOCAL_SOURCE,
  };
}

export function asPlayedFrom(track: PlayerTrack, source: PlayerSource | null): PlayerTrack {
  if (source === null) return track;
  return {
    ...track,
    format: source.format,
    bitrateKbps: source.bitrateKbps,
    lossless: isLosslessFormat(source.format),
  };
}

export function streamUrlFor(
  trackId: string,
  conversion: StreamConversion | null,
  offsetSeconds: number,
  source: string | null
): string {
  const base = `/api/v1/library/tracks/${encodeURIComponent(trackId)}/stream`;
  const query = new URLSearchParams();
  if (source !== null) query.set("source", source);
  if (conversion !== null) {
    query.set("format", conversion.format);
    query.set("maxBitrate", String(conversion.bitrateKbps));
    if (offsetSeconds > 0) query.set("offset", String(Math.floor(offsetSeconds)));
  }
  const text = query.toString();
  return text.length === 0 ? base : `${base}?${text}`;
}

export function isPlayerSounding(state: Pick<PlayerSessionState, "playing" | "live">): boolean {
  return state.playing || state.live?.status === "connecting" || state.live?.status === "playing";
}

export function liveStreamUrlFor(stationId: string, connection: string): string {
  const query = new URLSearchParams({ connection });
  return `/api/v1/internet-radio/${encodeURIComponent(stationId)}/stream?${query.toString()}`;
}

export function needsConversion(format: string, canPlay: (mimeType: string) => boolean): boolean {
  const mimeType = PLAYBACK_MIME_BY_FORMAT[format.toLowerCase()];
  if (mimeType === undefined) return true;
  return !canPlay(mimeType);
}

function shuffled(indices: readonly number[]): number[] {
  const rest = [...indices];
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = rest[i];
    rest[i] = rest[j] ?? swap ?? 0;
    rest[j] = swap ?? 0;
  }
  return rest;
}

function isAutoplayAt(queue: readonly PlayerTrack[], index: number, autoplayIds: ReadonlySet<string>): boolean {
  const track = queue[index];
  return track !== undefined && autoplayIds.has(track.id);
}

export function shuffledOrder(
  queue: readonly PlayerTrack[],
  startIndex: number,
  autoplayIds: ReadonlySet<string>
): number[] {
  const rest = queue.map((_, index) => index).filter((index) => index !== startIndex);
  const chosen = rest.filter((index) => !isAutoplayAt(queue, index, autoplayIds));
  const radio = rest.filter((index) => isAutoplayAt(queue, index, autoplayIds));
  return [startIndex, ...shuffled(chosen), ...shuffled(radio)];
}

export function queueWindow(
  tracks: readonly PlayerTrack[],
  startIndex: number
): { queue: PlayerTrack[]; index: number } {
  const unique = withoutRepeats(tracks, [], tracks.length);
  const start = tracks[startIndex];
  const at =
    start === undefined
      ? 0
      : Math.max(
          0,
          unique.findIndex((track) => track.id === start.id)
        );
  const from = Math.min(at, Math.max(0, unique.length - MAX_QUEUE_TRACKS));
  return { queue: unique.slice(from, from + MAX_QUEUE_TRACKS), index: at - from };
}

export function upcomingOrder(state: PlayerSessionState): number[] {
  if (state.queue.length === 0) return [];
  if (!state.shuffle) {
    return Array.from({ length: state.queue.length - state.index - 1 }, (_, step) => state.index + step + 1);
  }
  const position = state.shuffleOrder.indexOf(state.index);
  if (position < 0) return [];
  return state.shuffleOrder.slice(position + 1);
}

function loopOrder(state: PlayerSessionState): number[] {
  if (state.repeat !== "all" || state.queue.length === 0) return [];
  if (!state.shuffle) return Array.from({ length: state.index }, (_, at) => at);
  const position = state.shuffleOrder.indexOf(state.index);
  if (position < 0) return [];
  return state.shuffleOrder.slice(0, position);
}

function comingOrder(state: PlayerSessionState): number[] {
  return [...upcomingOrder(state), ...loopOrder(state)];
}

export function withoutQueueIndex(order: readonly number[], removed: number): number[] {
  return order.filter((index) => index !== removed).map((index) => (index > removed ? index - 1 : index));
}

export function upcomingQueueIds(state: PlayerSessionState): Set<string> {
  const ids = new Set<string>();
  for (const index of comingOrder(state)) {
    const track = state.queue[index];
    if (track !== undefined) ids.add(track.id);
  }
  return ids;
}

export function visibleQueueIds(state: PlayerSessionState): Set<string> {
  const ids = upcomingQueueIds(state);
  const current = state.queue[state.index];
  if (current !== undefined) ids.add(current.id);
  return ids;
}

export function upcomingPositionsOf(state: PlayerSessionState, trackId: string): number[] {
  return comingOrder(state).filter((index) => state.queue[index]?.id === trackId);
}

export function hiddenQueuePositions(state: PlayerSessionState): number[] {
  const shown = new Set(comingOrder(state));
  shown.add(state.index);
  const positions = state.queue.map((_, at) => at);
  const byPlay = state.shuffle ? [...state.shuffleOrder, ...positions] : positions;
  return [...new Set(byPlay)].filter((at) => !shown.has(at));
}

export function nowPlayingOf(state: PlayerSessionState): NowPlayingTrack | null {
  if (!state.started) return null;
  const mirroring = isMirroring(state);
  const track = mirroring ? (state.remote?.track ?? null) : (state.queue[state.index] ?? null);
  if (track === null) return null;
  return { trackId: track.id, playing: mirroring ? state.remote?.playing === true : state.playing };
}

export function resumePointOf(state: PlayerSessionState): ResumePoint | null {
  if (!state.started || isMirroring(state)) return null;
  const track = state.queue[state.index];
  if (track === undefined) return null;
  return {
    track,
    index: state.index,
    total: state.queue.length,
    positionSeconds: Math.floor(state.positionSeconds),
    playing: state.playing,
  };
}

export function sameResumePoint(left: ResumePoint, right: ResumePoint): boolean {
  return (
    left.track === right.track &&
    left.index === right.index &&
    left.total === right.total &&
    left.positionSeconds === right.positionSeconds &&
    left.playing === right.playing
  );
}

export function queuePresenceOf(
  trackId: string,
  nowPlaying: NowPlayingTrack | null,
  upcoming: ReadonlySet<string>
): QueuePresence {
  if (nowPlaying !== null && nowPlaying.trackId === trackId) return nowPlaying.playing ? "playing" : "paused";
  return upcoming.has(trackId) ? "upcoming" : "absent";
}

export function withoutQueuePositions(
  state: PlayerSessionState,
  removed: readonly number[]
): { queue: PlayerTrack[]; index: number; shuffleOrder: number[] } {
  const dropped = new Set(removed);
  const queue = state.queue.filter((_, at) => !dropped.has(at));
  let index = state.index;
  let shuffleOrder = [...state.shuffleOrder];
  for (const at of [...dropped].sort((a, b) => b - a)) {
    shuffleOrder = withoutQueueIndex(shuffleOrder, at);
    if (at < index) index -= 1;
  }
  return { queue, index, shuffleOrder };
}

export function resolveQueueAdditions(
  state: PlayerSessionState,
  tracks: readonly PlayerTrack[]
): { fresh: PlayerTrack[]; dropped: number[]; outcome: QueueAddOutcome } {
  const visible = visibleQueueIds(state);
  const seen = new Set<string>();
  const wanted: PlayerTrack[] = [];
  for (const track of tracks) {
    if (visible.has(track.id) || seen.has(track.id)) continue;
    seen.add(track.id);
    wanted.push(track);
  }

  const shown = comingOrder(state).length + (state.queue[state.index] === undefined ? 0 : 1);
  const relocated = new Set<number>();
  const fresh: PlayerTrack[] = [];
  for (const track of wanted) {
    if (shown + fresh.length >= MAX_QUEUE_TRACKS) break;
    const at = state.queue.findIndex((queued) => queued.id === track.id);
    if (at >= 0) relocated.add(at);
    fresh.push(track);
  }

  const excess = state.queue.length + fresh.length - relocated.size - MAX_QUEUE_TRACKS;
  const forgotten =
    excess > 0
      ? hiddenQueuePositions(state)
          .filter((at) => !relocated.has(at))
          .slice(0, excess)
      : [];

  return {
    fresh,
    dropped: [...relocated, ...forgotten],
    outcome: { added: fresh.length, full: fresh.length < wanted.length, skipped: tracks.length - fresh.length },
  };
}

function entriesAt(state: PlayerSessionState, order: readonly number[]): PlayerQueueEntry[] {
  return order.flatMap((index) => {
    const track = state.queue[index];
    return track === undefined ? [] : [{ index, track }];
  });
}

export function queueSections(state: PlayerSessionState): {
  upNext: PlayerQueueEntry[];
  autoplay: PlayerQueueEntry[];
  loop: PlayerQueueEntry[];
} {
  const upcoming = entriesAt(state, upcomingOrder(state));
  return {
    upNext: upcoming.filter((entry) => !state.autoplayIds.has(entry.track.id)),
    autoplay: upcoming.filter((entry) => state.autoplayIds.has(entry.track.id)),
    loop: entriesAt(state, loopOrder(state)),
  };
}

export function autoplayDue(state: PlayerSessionState): boolean {
  if (!state.autoplay || !state.playing || state.remote !== null || state.repeat !== "off") return false;
  return upcomingOrder(state).length < AUTOPLAY_REFILL_BELOW;
}

export function autoplaySignature(state: PlayerSessionState): string {
  return `${state.queue[state.index]?.id ?? ""}:${state.queue.length}`;
}

export function autoplaySeeds(state: PlayerSessionState, random: () => number): string[] {
  const current = state.queue[state.index];
  if (current === undefined) return [];
  const chosen = state.queue.filter((track) => track.id !== current.id && !state.autoplayIds.has(track.id));
  const pool = (chosen.length > 0 ? chosen : state.queue.filter((track) => track.id !== current.id)).map(
    (track) => track.id
  );
  const picked: string[] = [];
  while (picked.length < AUTOPLAY_SEED_LIMIT - 1 && pool.length > 0) {
    const at = Math.floor(random() * pool.length);
    picked.push(...pool.splice(at, 1));
  }
  return [current.id, ...picked];
}

export function insertBeforeAutoplay(
  state: PlayerSessionState,
  tracks: readonly PlayerTrack[]
): { queue: PlayerTrack[]; shuffleOrder: number[] } {
  const firstAutoplay = state.queue.findIndex((track, at) => at > state.index && state.autoplayIds.has(track.id));
  const at = firstAutoplay < 0 ? state.queue.length : firstAutoplay;
  const queue = [...state.queue.slice(0, at), ...tracks, ...state.queue.slice(at)];
  const fresh = tracks.map((_, offset) => at + offset);
  const shifted = state.shuffleOrder.map((index) => (index >= at ? index + tracks.length : index));
  const playing = shifted.indexOf(state.index);
  const before = shifted.findIndex(
    (index, position) => position > playing && isAutoplayAt(queue, index, state.autoplayIds)
  );
  const shuffleOrder =
    before < 0 ? [...shifted, ...fresh] : [...shifted.slice(0, before), ...fresh, ...shifted.slice(before)];
  return { queue, shuffleOrder };
}

export function insertAfterCurrent(
  state: PlayerSessionState,
  tracks: readonly PlayerTrack[]
): { queue: PlayerTrack[]; shuffleOrder: number[] } {
  const at = state.index + 1;
  const queue = [...state.queue.slice(0, at), ...tracks, ...state.queue.slice(at)];
  const fresh = tracks.map((_, offset) => at + offset);
  const shifted = state.shuffleOrder.map((index) => (index >= at ? index + tracks.length : index));
  const playing = shifted.indexOf(state.index);
  const shuffleOrder =
    playing < 0 ? [...fresh, ...shifted] : [...shifted.slice(0, playing + 1), ...fresh, ...shifted.slice(playing + 1)];
  return { queue, shuffleOrder };
}

export function autoplayIdsAmong(tracks: readonly PlayerTrack[], autoplayTrackIds: readonly string[]): Set<string> {
  const wanted = new Set(autoplayTrackIds);
  return new Set(tracks.filter((track) => wanted.has(track.id)).map((track) => track.id));
}

export function nextIndexIn(state: PlayerSessionState): number | null {
  if (state.queue.length === 0) return null;
  if (!state.shuffle) return state.index + 1 < state.queue.length ? state.index + 1 : null;
  const position = state.shuffleOrder.indexOf(state.index);
  if (position < 0 || position + 1 >= state.shuffleOrder.length) return null;
  return state.shuffleOrder[position + 1] ?? null;
}

export function previousIndexIn(state: PlayerSessionState): number | null {
  if (state.queue.length === 0) return null;
  if (!state.shuffle) return state.index > 0 ? state.index - 1 : null;
  const position = state.shuffleOrder.indexOf(state.index);
  if (position <= 0) return null;
  return state.shuffleOrder[position - 1] ?? null;
}

function sameIds(left: readonly string[] | null, right: readonly string[] | null): boolean {
  if (left === null || right === null) return left === right;
  return left.length === right.length && left.every((id, index) => id === right[index]);
}

export function queueRewritten(previous: SessionSnapshot | null, next: SessionSnapshot): boolean {
  if (previous === null) return true;
  return !sameIds(previous.trackIds, next.trackIds) || !sameIds(previous.playOrder, next.playOrder);
}

export function shuffleFrom(
  tracks: readonly PlayerTrack[],
  playOrder: readonly string[] | null
): { shuffle: boolean; shuffleOrder: number[] } {
  if (playOrder === null) return { shuffle: false, shuffleOrder: [] };
  const at = new Map(tracks.map((track, index) => [track.id, index]));
  const listed = [...new Set(playOrder.flatMap((id) => at.get(id) ?? []))];
  const seen = new Set(listed);
  return {
    shuffle: true,
    shuffleOrder: [...listed, ...tracks.map((_, index) => index).filter((index) => !seen.has(index))],
  };
}

export function queueChanged(previous: SessionSnapshot | null, next: SessionSnapshot): boolean {
  if (previous === null) return true;
  if (previous.currentTrackId !== next.currentTrackId) return true;
  return queueRewritten(previous, next);
}

export function sessionChanged(previous: SessionSnapshot | null, next: SessionSnapshot): boolean {
  if (queueChanged(previous, next)) return true;
  return Math.abs((previous?.positionMs ?? 0) - next.positionMs) >= SESSION_POSITION_DRIFT_MS;
}

export function beatIsDue(lastBeatAt: number, now: number): boolean {
  return now - lastBeatAt >= DEVICE_HEARTBEAT_MS;
}

export function mirroredPositionSeconds(remote: RemotePlayback, now: number): number {
  if (!remote.playing) return remote.positionSeconds;
  return remote.positionSeconds + Math.max(0, (now - remote.updatedAt) / 1000);
}

export function expectedPosition(
  previous: { playing: boolean; positionSeconds: number; at: number },
  now: number
): number {
  if (!previous.playing) return previous.positionSeconds;
  return previous.positionSeconds + Math.max(0, (now - previous.at) / 1000);
}

export function trackSummary(session: PlayerSessionState): PlaybackTrackSummary | null {
  const current = session.queue[session.index] ?? null;
  if (current === null) return null;
  return {
    id: current.id,
    title: current.title,
    artist: current.artist,
    album: current.album,
    durationSeconds: session.durationSeconds > 0 ? Math.round(session.durationSeconds) : current.durationSeconds,
    format: current.format,
    bitrateKbps: current.bitrateKbps,
    lossless: current.lossless,
    artworkUrl: current.artworkUrl,
  };
}

export function isMirroring(session: PlayerSessionState): boolean {
  return session.remote !== null && !session.playing;
}

export function isResumableHere(session: PlayerSessionState): boolean {
  return !isMirroring(session) && session.halt !== "queueEnd";
}

export function beginListen(trackId: string, startedAt: number, positionSeconds: number): ListenProgress {
  return { trackId, startedAt, listenedSeconds: 0, lastPositionSeconds: positionSeconds, recorded: false };
}

export function accumulateListen(progress: ListenProgress, positionSeconds: number): ListenProgress {
  const delta = positionSeconds - progress.lastPositionSeconds;
  const heard = delta > 0 && delta <= LISTEN_DELTA_CEILING_SECONDS ? delta : 0;
  return { ...progress, listenedSeconds: progress.listenedSeconds + heard, lastPositionSeconds: positionSeconds };
}

export function listenThresholdSeconds(durationSeconds: number): number {
  return Math.min(durationSeconds * LISTEN_FRACTION, LISTEN_MAX_SECONDS);
}

export function withoutRepeats(
  tracks: readonly PlayerTrack[],
  against: readonly PlayerTrack[],
  room: number
): PlayerTrack[] {
  const seen = new Set(against.map((track) => track.id));
  const kept: PlayerTrack[] = [];
  for (const track of tracks) {
    if (kept.length >= room) break;
    if (seen.has(track.id)) continue;
    seen.add(track.id);
    kept.push(track);
  }
  return kept;
}

export function listenIsDue(progress: ListenProgress, durationSeconds: number): boolean {
  if (progress.recorded || durationSeconds <= 0) return false;
  return progress.listenedSeconds >= listenThresholdSeconds(durationSeconds);
}

export function listenRestarted(progress: ListenProgress, positionSeconds: number): boolean {
  if (!progress.recorded) return false;
  return positionSeconds + LISTEN_DELTA_CEILING_SECONDS < progress.lastPositionSeconds;
}

export function startedSecondsAgo(progress: ListenProgress, now: number): number {
  return Math.max(0, Math.round((now - progress.startedAt) / 1000));
}

export function scrobbleStateFrom(connections: readonly ListeningConnectionStatus[]): PlayerScrobbleState {
  const sending = connections.filter((connection) => connection.connected && connection.scrobbleEnabled);
  if (sending.length === 0) return "off";
  if (
    sending.some((connection) => connection.lastFailure === "unauthorized" || connection.lastFailure === "rejected")
  ) {
    return "failed";
  }
  if (sending.some((connection) => connection.lastFailure === "unavailable")) return "retrying";
  return "sending";
}

export function scrobbleLockFrom(
  channel: { default: boolean; private: boolean } | undefined,
  privateSession: boolean
): PlayerScrobbleLock | null {
  if (channel === undefined) return null;
  if (!channel.default) return "account";
  return privateSession && !channel.private ? "private" : null;
}

export function focusedControlNames(element: Element | null): string[] {
  if (element === null || element === document.body) return [];
  return [element.getAttribute("aria-label"), element.textContent].filter(
    (name): name is string => name !== null && name !== ""
  );
}

export function isPlayPauseShortcut(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return false;
  if (event.key !== " " && event.code !== "Space") return false;
  const target = event.target;
  if (!(target instanceof Element)) return true;
  if (isTextEntryTarget(target)) return false;
  return target.closest(DIALOG_OR_MENU_SELECTOR) === null;
}
