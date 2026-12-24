import type { PlayerDevice, PlayerSettingsView, PlayerTrack, PlayerView } from "@components/Player";
import type { TFunction } from "i18next";

import { NO_ALBUM_ID, NO_REPLAY_GAIN, NO_SOURCES } from "./constants";
import { toneFor } from "./helpers";
import type { LiveSession, LiveStation, PlayerSessionState } from "./types";

export interface LiveViewInput {
  session: PlayerSessionState;
  live: LiveSession;
  station: LiveStation;
  settings: PlayerSettingsView;
  equalizerLabel: string;
  device: PlayerDevice;
  privateSession: boolean;
  t: TFunction<"player">;
}

export function liveHeadingOf(
  live: LiveSession,
  station: LiveStation,
  t: TFunction<"player">
): { title: string; artist: string } {
  return live.title === null
    ? { title: station.name, artist: t("live.title") }
    : { title: live.title, artist: station.name };
}

function liveFormatLabelOf(station: LiveStation, t: TFunction<"player">): string | null {
  if (station.codec === null) return null;
  const codec = station.codec.toUpperCase();
  return station.bitrateKbps === null ? codec : t("chain.fileValue", { format: codec, bitrate: station.bitrateKbps });
}

function displayTrackOf(live: LiveSession, station: LiveStation, t: TFunction<"player">): PlayerTrack {
  const heading = liveHeadingOf(live, station, t);
  return {
    id: station.id,
    title: heading.title,
    artist: heading.artist,
    album: "",
    albumId: NO_ALBUM_ID,
    durationSeconds: 0,
    format: station.codec ?? "",
    bitrateKbps: station.bitrateKbps ?? 0,
    lossless: false,
    tone: toneFor(station.id),
    artworkUrl: null,
    replayGain: NO_REPLAY_GAIN,
    sources: NO_SOURCES,
  };
}

export function liveViewOf({
  session,
  live,
  station,
  settings,
  equalizerLabel,
  device,
  privateSession,
  t,
}: LiveViewInput): PlayerView {
  const formatLabel = liveFormatLabelOf(station, t);
  return {
    live: {
      station,
      status: live.status,
      title: live.title,
      canSkip: live.stations.length > 1,
      formatLabel,
    },
    track: displayTrackOf(live, station, t),
    positionSeconds: 0,
    scrubSeconds: null,
    playing: live.status === "playing",
    stopped: live.status === "stopped",
    loading: live.status === "connecting",
    failing: live.status === "failed",
    shuffle: false,
    repeat: "off",
    volume: session.volume,
    muted: session.muted,
    devices: [device],
    activeDevice: device,
    chain: {
      source: null,
      fileLabel: formatLabel ?? t("live.title"),
      transcoding: false,
      serverLabel: t("live.relay"),
      equalizerLabel,
      equalizerActive: session.equalizer.enabled,
    },
    sourceOptions: [],
    favorite: false,
    rating: null,
    chainVisible: session.chainVisible,
    devicesOpen: false,
    settingsOpen: session.settingsOpen,
    ...settings,
    lyricsOpen: false,
    lyrics: null,
    lyricsLoading: false,
    lyricsFailure: null,
    scrobble: "off",
    scrobbleActionable: false,
    scrobbleLock: null,
    privateSession,
    upgrading: false,
    modesOpen: session.modesOpen,
    queueOpen: false,
    listening: { live: [], earlier: [], roomOpen: false, arrival: null },
    queueEditable: false,
    queue: { playing: null, upNext: [], autoplay: [], loop: [] },
    mode: session.mode,
    fullscreen: session.fullscreen,
  };
}
