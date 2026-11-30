import type { PlaybackStatePayload, PlayerCommandPayload } from "@api/__generated__/types";

import { LIVE_IGNORED_COMMANDS, NO_ALBUM_ID, NO_REPLAY_GAIN, NO_SOURCES } from "./constants";
import { deviceIdentity } from "./device";
import { toneFor } from "./helpers";
import { applyRemoteSettings, applyRemoteView } from "./remote-settings";
import { actions, getSnapshot } from "./store";

export type QueueCommandPayload = Extract<
  PlayerCommandPayload,
  { command: "queueAdd" | "queueRemove" | "queueClear" | "queueMove" | "queuePlay" }
>;

let takeOverHandler: (() => void) | null = null;
let unknownTrackHandler: ((trackId: string) => void) | null = null;
let queueCommandHandler: ((command: QueueCommandPayload) => void) | null = null;
let transferHandler: ((deviceId: string) => void) | null = null;
let accountRefreshHandler: (() => void) | null = null;
let commandAppliedListener: (() => void) | null = null;
let lastCommandAt = 0;
let lastStateAt = 0;

export function setTakeOverHandler(handler: (() => void) | null): void {
  takeOverHandler = handler;
}

export function setTransferHandler(handler: ((deviceId: string) => void) | null): void {
  transferHandler = handler;
}

export function setAccountRefreshHandler(handler: (() => void) | null): void {
  accountRefreshHandler = handler;
}

export function setCommandAppliedListener(listener: (() => void) | null): void {
  commandAppliedListener = listener;
}

export function lastAppliedCommandAt(): number {
  return lastCommandAt;
}

export function setUnknownTrackHandler(handler: ((trackId: string) => void) | null): void {
  unknownTrackHandler = handler;
}

export function setQueueCommandHandler(handler: ((command: QueueCommandPayload) => void) | null): void {
  queueCommandHandler = handler;
}

export function noteCommandIssued(issuedAt: number): void {
  lastStateAt = Math.max(lastStateAt, issuedAt);
}

export function adoptSharedQueue(trackId: string): void {
  if (getSnapshot().live !== null) return;
  unknownTrackHandler?.(trackId);
}

export function applyPlayerCommand(command: PlayerCommandPayload): void {
  if (command.deviceId !== deviceIdentity().id) return;
  if (command.issuedAt < lastCommandAt) return;
  lastCommandAt = command.issuedAt;
  if (getSnapshot().live !== null && LIVE_IGNORED_COMMANDS.has(command.command)) return;

  switch (command.command) {
    case "handOver":
      takeOverHandler?.();
      return;
    case "play":
      actions.resumeHere();
      return;
    case "pause":
      actions.pauseHere();
      return;
    case "stop":
      actions.stop();
      return;
    case "next":
      actions.next();
      return;
    case "previous":
      actions.previous();
      return;
    case "seek":
      if (command.seekSeconds !== undefined) actions.seekTo(command.seekSeconds);
      return;
    case "toggleShuffle":
      actions.toggleShuffle();
      return;
    case "cycleRepeat":
      actions.cycleRepeat();
      return;
    case "toggleMute":
      actions.toggleMute();
      return;
    case "setVolume":
      if (command.volumeLevel !== undefined) actions.setVolume(command.volumeLevel);
      return;
    case "queueAdd":
    case "queueRemove":
    case "queueClear":
    case "queueMove":
    case "queuePlay":
      queueCommandHandler?.(command);
      return;
    case "applySettings":
      applyRemoteSettings(command);
      commandAppliedListener?.();
      return;
    case "showView":
      applyRemoteView(command);
      commandAppliedListener?.();
      return;
    case "transferTo":
      transferHandler?.(command.targetDeviceId);
      return;
    case "refreshAccount":
      accountRefreshHandler?.();
      return;
  }
}

export function applyPlaybackState(state: PlaybackStatePayload): void {
  if (state.deviceId === deviceIdentity().id) return;
  if (state.issuedAt < lastStateAt) return;
  lastStateAt = state.issuedAt;

  actions.applyRemoteState({
    deviceId: state.deviceId,
    deviceName: state.deviceName,
    playing: state.playing,
    track:
      state.track === null
        ? null
        : {
            ...state.track,
            tone: toneFor(state.track.id),
            albumId: NO_ALBUM_ID,
            replayGain: NO_REPLAY_GAIN,
            sources: NO_SOURCES,
          },
    confirmed: true,
    positionSeconds: state.positionSeconds,
    shuffle: state.shuffle,
    repeat: state.repeat,
    volume: state.volume,
    muted: state.muted,
    transcoding: state.transcoding,
    updatedAt: Date.now(),
  });

  if (state.playing && state.track !== null) adoptSharedQueue(state.track.id);
}
