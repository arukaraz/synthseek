"use client";

import { nextRepeat, type PlayerActions, type PlayerDevice, type PlayerView } from "@components/Player";
import type { QueuePresence } from "@components/ui/QueueAddButton";
import {
  useFavoriteTracks,
  useListeningConnections,
  useSetFavoriteTrack,
  useSetPrivateSession,
  useSetScrobbleEnabled,
  useSetTrackRating,
  useShownRating,
  useTrackLyrics,
  useTrackRatings,
  useUpgradeTracks,
} from "@hooks/api";
import { useSetPlaybackProfile } from "@hooks/api/mutations/auth/useSetPlaybackProfile";
import { useRefreshCurrentUser } from "@hooks/api/queries/useRefreshCurrentUser";
import { useNow } from "@hooks/ui/useNow";
import { announce } from "@utils/announcer";
import { privateSessionActive } from "@utils/private-session";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { resolveFriendlyError } from "@modules/errors";
import { useAuthContext } from "@modules/providers/AuthProvider";
import { useTranslation } from "react-i18next";

import { setAccountRefreshHandler } from "./commands";
import { CONVERTED_BITRATE_KBPS } from "./constants";
import { deviceKindFrom } from "./device";
import {
  asPlayedFrom,
  isMirroring,
  isResumableHere,
  mirroredPositionSeconds,
  nowPlayingOf,
  playingSourceOf,
  queuePresenceOf,
  queueSections,
  scrobbleLockFrom,
  scrobbleStateFrom,
  sourceLabelFor,
  sourceOptionFrom,
  upcomingQueueIds,
} from "./helpers";
import { liveStationOf } from "./live-session";
import { liveHeadingOf, liveViewOf } from "./liveView";
import { playerSettingsActionsOf, playerSettingsViewOf } from "./settingsSlice";
import {
  actions,
  currentTrack,
  EMPTY_STATE,
  getSnapshot,
  setAutoplayPreference,
  setLoudnessPreferences,
  setMessages,
  subscribe,
} from "./store";
import { equalizerLabelOf } from "./viewLabels";
import { useAutoplayFill } from "./useAutoplayFill";
import { useListeningRoom } from "./useListeningRoom";
import { useTrackSilence } from "./useTrackSilence";
import { usePlayerDevices } from "./useDevices";
import { usePlayerDocumentTitle } from "./useDocumentTitle";
import { usePlayReporter } from "./usePlayReporter";
import { useStartRadio } from "./useStartRadio";
import type { NowPlayingTrack, PlayerDockState, PlayerSessionState } from "./types";

const EMPTY_QUEUED_IDS: ReadonlySet<string> = new Set<string>();

function dockSnapshot(): PlayerDockState {
  const session = getSnapshot();
  if (!session.started && session.live === null) return "hidden";
  return session.chainVisible ? "chain" : "bar";
}

export function usePlayerDock(): PlayerDockState {
  return useSyncExternalStore(subscribe, dockSnapshot, () => "hidden");
}

function bottomDockSnapshot(): PlayerDockState {
  const session = getSnapshot();
  if (session.mode !== "normal" || session.fullscreen) return "hidden";
  return dockSnapshot();
}

export function usePlayerBottomDock(): PlayerDockState {
  return useSyncExternalStore(subscribe, bottomDockSnapshot, () => "hidden");
}

let upcomingFrom: { queue: unknown; index: number; shuffle: boolean; order: unknown; repeat: unknown } | null = null;
let upcomingIds: ReadonlySet<string> = new Set<string>();

export function upcomingTrackIdsSnapshot(): ReadonlySet<string> {
  const session = getSnapshot();
  if (
    upcomingFrom === null ||
    upcomingFrom.queue !== session.queue ||
    upcomingFrom.index !== session.index ||
    upcomingFrom.shuffle !== session.shuffle ||
    upcomingFrom.order !== session.shuffleOrder ||
    upcomingFrom.repeat !== session.repeat
  ) {
    upcomingFrom = {
      queue: session.queue,
      index: session.index,
      shuffle: session.shuffle,
      order: session.shuffleOrder,
      repeat: session.repeat,
    };
    upcomingIds = upcomingQueueIds(session);
  }
  return upcomingIds;
}

let nowPlaying: NowPlayingTrack | null = null;

export function nowPlayingSnapshot(): NowPlayingTrack | null {
  const next = nowPlayingOf(getSnapshot());
  if (next === null) {
    nowPlaying = null;
  } else if (nowPlaying === null || nowPlaying.trackId !== next.trackId || nowPlaying.playing !== next.playing) {
    nowPlaying = next;
  }
  return nowPlaying;
}

export function useQueuePresence(): (trackId: string) => QueuePresence {
  const upcoming = useSyncExternalStore(subscribe, upcomingTrackIdsSnapshot, () => EMPTY_QUEUED_IDS);
  const current = useSyncExternalStore(subscribe, nowPlayingSnapshot, () => null);
  return useCallback((trackId: string) => queuePresenceOf(trackId, current, upcoming), [current, upcoming]);
}

export function resumableHereSnapshot(): boolean {
  return isResumableHere(getSnapshot());
}

export function usePlayerResumableHere(): boolean {
  return useSyncExternalStore(subscribe, resumableHereSnapshot, () => false);
}

function usePlayerSession(): PlayerSessionState {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_STATE);
}

export function usePlayer(): { view: PlayerView | null; actions: PlayerActions } {
  const { t } = useTranslation("player");
  const { currentUser } = useAuthContext();
  const session = usePlayerSession();
  const liveStation = liveStationOf(session.live);
  const { devices: known, handOverTo, commandActive } = usePlayerDevices();
  usePlayReporter();
  useAutoplayFill();
  useTrackSilence();
  const startStation = useStartRadio();
  const room = useListeningRoom();
  const mirroring = isMirroring(session);
  const localKind = typeof navigator === "undefined" ? "computer" : deviceKindFrom(navigator.userAgent);
  const playingTrack = (mirroring ? (session.remote?.track ?? null) : (session.queue[session.index] ?? null)) ?? null;
  const measured = mirroring ? (session.remote?.track?.durationSeconds ?? 0) : session.durationSeconds;
  const track = useMemo(
    () =>
      playingTrack === null
        ? null
        : { ...playingTrack, durationSeconds: measured > 0 ? measured : playingTrack.durationSeconds },
    [playingTrack, measured]
  );

  const favorites = useFavoriteTracks(track === null ? [] : [track.id]);
  const connections = useListeningConnections();
  const {
    mutate: setScrobbleEnabled,
    isPending: scrobblePending,
    variables: scrobbleVariables,
  } = useSetScrobbleEnabled();
  const { mutate: upgradeTracks, isPending: upgradePending } = useUpgradeTracks();
  const { mutate: setProfile } = useSetPlaybackProfile();
  const refreshCurrentUser = useRefreshCurrentUser();
  const searchBetterQuality = useCallback(() => {
    if (track === null) return;
    upgradeTracks({ trackIds: [track.id] });
  }, [track, upgradeTracks]);
  const startRadio = useCallback(() => {
    if (track === null || mirroring) return;
    void startStation({ kind: "tracks", trackIds: [track.id] }, track);
  }, [mirroring, startStation, track]);
  const connected = (connections.data ?? []).filter((connection) => connection.connected);
  const toggleScrobbling = useCallback(() => {
    const enabled = !connected.some((connection) => connection.scrobbleEnabled);
    for (const connection of connected) setScrobbleEnabled({ service: connection.service, enabled });
  }, [connected, setScrobbleEnabled]);
  const now = useNow();
  const { mutate: setPrivateSession } = useSetPrivateSession();
  const privateSession = privateSessionActive(currentUser, now);
  const scrobbleLock = scrobbleLockFrom(currentUser?.playChannels.scrobble, privateSession);
  const endPrivateSession = useCallback(() => setPrivateSession({ enabled: false }), [setPrivateSession]);
  const togglePrivateSession = useCallback(
    () => setPrivateSession({ enabled: !privateSession }),
    [privateSession, setPrivateSession]
  );
  const lyrics = useTrackLyrics(session.lyricsOpen && track !== null ? track.id : null);
  const { mutate: setFavorite, isPending, variables } = useSetFavoriteTrack();
  const pendingForThisTrack = isPending && variables.trackId === track?.id;
  const favorite = pendingForThisTrack ? variables.favorite : (favorites.data ?? []).includes(track?.id ?? "");

  const toggleFavorite = useCallback(() => {
    if (track === null) return;
    setFavorite({ trackId: track.id, favorite: !favorite });
  }, [favorite, setFavorite, track]);

  const ratings = useTrackRatings(track === null ? [] : [track.id]);
  const rating = useShownRating(track?.id ?? null, ratings.data?.[track?.id ?? ""] ?? null);
  const { mutate: rateTrack } = useSetTrackRating();
  const setRating = useCallback(
    (next: number | null) => {
      if (track === null) return;
      rateTrack({ trackId: track.id, rating: next });
    },
    [rateTrack, track]
  );

  useEffect(() => {
    setMessages({
      skipping: (title) => t("notice.skipping", { title }),
      tryingSource: (title, failedSource, nextSource) =>
        t("notice.tryingSource", {
          title,
          failed: sourceLabelFor(failedSource, t("source.local")),
          next: sourceLabelFor(nextSource, t("source.local")),
        }),
      resumedFrom: (client) => t("notice.resumed", { client }),
      handOverFailed: (device) => t("notice.handOverFailed", { device }),
      deviceGone: t("notice.deviceGone"),
      queueEnd: t("notice.queueEnd"),
      autoplayBlocked: t("notice.autoplayBlocked"),
      tooManyFailures: t("notice.tooManyFailures"),
    });
  }, [t]);

  useEffect(() => {
    actions.restoreVolume();
    actions.restoreMode();
    actions.restorePlaybackSettings();
  }, []);

  useEffect(() => {
    if (currentUser === null) return;
    setLoudnessPreferences({
      enabled: currentUser.loudnessNormalization,
      preAmpDb: currentUser.loudnessPreampDb,
    });
    setAutoplayPreference(currentUser.autoplayEnabled);
  }, [currentUser]);

  useEffect(() => {
    setAccountRefreshHandler(refreshCurrentUser);
    return () => setAccountRefreshHandler(null);
  }, [refreshCurrentUser]);

  const here: PlayerDevice = {
    id: "here",
    name: t("devices.thisBrowser"),
    kind: localKind,
    active: !mirroring,
    local: true,
    armed: true,
    playing: session.playing,
  };

  const playingOn = session.remote;
  const sounding = mirroring && playingOn !== null ? playingOn.playing : session.playing;

  const liveHeading =
    session.live === null || liveStation === null ? null : liveHeadingOf(session.live, liveStation, t);
  const failedStationName = session.live?.status === "failed" ? (liveStation?.name ?? null) : null;

  useEffect(() => {
    if (failedStationName !== null) announce(t("live.problem", { name: failedStationName }));
  }, [failedStationName, t]);

  usePlayerDocumentTitle(
    liveHeading !== null
      ? session.live?.status === "playing"
        ? t("nowPlaying", liveHeading)
        : null
      : sounding && track !== null
        ? t("nowPlaying", { title: track.title, artist: track.artist })
        : null
  );

  const mirrored: PlayerDevice | null =
    playingOn === null
      ? null
      : {
          id: playingOn.deviceId,
          name: playingOn.deviceName,
          kind: known.find((device) => device.id === playingOn.deviceId)?.kind ?? "computer",
          active: mirroring,
          local: false,
          armed: true,
          playing: playingOn.playing,
        };

  const devices: PlayerDevice[] = [
    here,
    ...(mirrored !== null && !known.some((device) => device.id === mirrored.id) ? [mirrored] : []),
    ...known.map((device) => {
      const announced = playingOn !== null && playingOn.deviceId === device.id ? playingOn : null;
      const someoneElseHasTheSound = (playingOn !== null && playingOn.deviceId !== device.id) || session.playing;
      const playing = announced !== null ? announced.playing : someoneElseHasTheSound ? false : device.playing;
      return {
        id: device.id,
        name: device.name,
        kind: device.kind,
        active: mirroring && device.id === playingOn?.deviceId,
        local: false,
        armed: device.armed || announced !== null,
        playing,
      };
    }),
  ];

  const playerActions: PlayerActions = {
    togglePlay: mirroring
      ? () => {
          const playing = playingOn?.playing === true;
          commandActive(playing ? "pause" : "play");
          actions.expectRemote({ playing: !playing });
        }
      : actions.togglePlay,
    stop: mirroring
      ? () => {
          commandActive("stop");
          actions.expectRemote({ playing: false, positionSeconds: 0 });
        }
      : actions.stop,
    clearQueue: actions.clearQueue,
    next: mirroring ? () => commandActive("next") : actions.next,
    previous: mirroring ? () => commandActive("previous") : actions.previous,
    seekTo: mirroring
      ? (seconds: number) => {
          commandActive("seek", seconds);
          actions.expectRemote({ positionSeconds: seconds });
        }
      : actions.seekTo,
    playHere: actions.playHere,
    scrubTo: actions.scrubTo,
    setVolume: mirroring
      ? (volume: number) => {
          commandActive("setVolume", volume);
          actions.expectRemote({ volume, muted: false });
        }
      : actions.setVolume,
    toggleMute: mirroring
      ? () => {
          commandActive("toggleMute");
          actions.expectRemote({ muted: !(playingOn?.muted ?? false) });
        }
      : actions.toggleMute,
    toggleShuffle: mirroring
      ? () => {
          commandActive("toggleShuffle");
          actions.expectRemote({ shuffle: !(playingOn?.shuffle ?? false) });
        }
      : actions.toggleShuffle,
    cycleRepeat: mirroring
      ? () => {
          commandActive("cycleRepeat");
          actions.expectRemote({ repeat: nextRepeat(playingOn?.repeat ?? "off") });
        }
      : actions.cycleRepeat,
    searchBetterQuality,
    toggleChain: actions.toggleChain,
    toggleLyrics: actions.toggleLyrics,
    openLyrics: actions.openLyrics,
    toggleScrobbling,
    endPrivateSession,
    togglePrivateSession,
    toggleDevices: actions.toggleDevices,
    toggleSettings: actions.toggleSettings,
    ...playerSettingsActionsOf(setProfile),
    startRadio,
    setSource: actions.setSource,
    toggleModes: actions.toggleModes,
    toggleQueue: actions.toggleQueue,
    toggleRoom: actions.toggleRoom,
    dismissArrival: room.dismissArrival,
    selectMode: actions.selectMode,
    jumpTo: actions.jumpTo,
    removeFromQueue: actions.removeFromQueue,
    reorderQueue: actions.reorderQueue,
    toggleFullscreen: actions.toggleFullscreen,
    toggleFavorite,
    setRating,
    handOverTo,
  };

  if (session.live !== null && liveStation !== null) {
    const liveSettings = playerSettingsViewOf(session, currentUser);
    return {
      view: liveViewOf({
        session,
        live: session.live,
        station: liveStation,
        settings: liveSettings,
        equalizerLabel: equalizerLabelOf(session, liveSettings, t),
        device: here,
        privateSession,
        t,
      }),
      actions: playerActions,
    };
  }

  if (track === null || !session.started) return { view: null, actions: playerActions };

  const activeDevice = mirroring && mirrored !== null ? mirrored : here;
  const chainTranscoding = mirroring && playingOn !== null ? playingOn.transcoding : session.transcoding;
  const settings = playerSettingsViewOf(session, currentUser);
  const equalizerLabel = equalizerLabelOf(session, settings, t);
  const conversionBitrate = session.conversion.enabled ? session.conversion.bitrateKbps : CONVERTED_BITRATE_KBPS;
  const serverLabel = !chainTranscoding
    ? t("chain.serverDirect")
    : mirroring
      ? t("chain.serverConverting")
      : t("chain.serverTranscoding", { bitrate: conversionBitrate });
  const playedSource = playingSourceOf(track, session.sourceChoice);
  const shown = asPlayedFrom(track, playedSource);
  const sourceOptions = track.sources.map((source) =>
    sourceOptionFrom(
      source,
      t("source.local"),
      t("chain.fileValue", { format: source.format.toUpperCase(), bitrate: source.bitrateKbps })
    )
  );

  const view: PlayerView = {
    live: null,
    track: shown,
    positionSeconds:
      playingOn !== null && !session.playing ? mirroredPositionSeconds(playingOn, Date.now()) : session.positionSeconds,
    scrubSeconds: session.scrubSeconds,
    playing: sounding,
    stopped: !mirroring && session.halt === "stopped",
    loading: mirroring ? false : session.loading,
    failing: !mirroring && session.consecutiveFailures > 0 && !session.playing && !session.loading,
    shuffle: mirroring && playingOn !== null ? playingOn.shuffle : session.shuffle,
    repeat: mirroring && playingOn !== null ? playingOn.repeat : session.repeat,
    volume: mirroring && playingOn !== null ? playingOn.volume : session.volume,
    muted: mirroring && playingOn !== null ? playingOn.muted : session.muted,
    devices,
    activeDevice,
    chain: {
      source: sourceOptions.find((option) => option.key === playedSource?.key) ?? null,
      fileLabel: t("chain.fileValue", { format: shown.format.toUpperCase(), bitrate: shown.bitrateKbps }),
      transcoding: chainTranscoding,
      serverLabel,
      equalizerLabel,
      equalizerActive: session.equalizer.enabled,
    },
    favorite,
    rating,
    chainVisible: session.chainVisible,
    devicesOpen: session.devicesOpen,
    settingsOpen: session.settingsOpen,
    ...settings,
    sourceOptions,
    modesOpen: session.modesOpen,
    queueOpen: session.queueOpen,
    listening: {
      live: room.live,
      earlier: room.earlier,
      roomOpen: session.roomOpen,
      arrival: session.roomOpen ? null : room.arrival,
    },
    queueEditable: !mirroring,
    queue: {
      playing: track === null ? null : { index: session.index, track },
      ...queueSections(session),
    },
    mode: session.mode,
    lyricsOpen: session.lyricsOpen,
    lyrics: lyrics.data ?? null,
    lyricsLoading: lyrics.isLoading,
    lyricsFailure: lyrics.isError ? resolveFriendlyError(lyrics.error).title : null,
    scrobble:
      scrobbleLock !== null
        ? "off"
        : scrobblePending && scrobbleVariables !== undefined
          ? scrobbleVariables.enabled
            ? "sending"
            : "off"
          : scrobbleStateFrom(connections.data ?? []),
    scrobbleActionable: scrobbleLock === null && connected.length > 0,
    scrobbleLock,
    privateSession,
    upgrading: upgradePending,
    fullscreen: session.fullscreen,
  };

  return { view, actions: playerActions };
}

export { actions as playerActions, currentTrack };
