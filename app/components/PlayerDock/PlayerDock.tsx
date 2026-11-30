"use client";

import { Player } from "@components/Player";
import {
  usePlayer,
  usePlayerDiagnostics,
  usePlayerSessionSync,
  usePlayPauseShortcut,
  useRemoteQueueCommands,
  useStationTitle,
} from "@hooks/ui/player";

export function PlayerDock() {
  const { view, actions } = usePlayer();
  usePlayerDiagnostics();
  usePlayerSessionSync();
  useRemoteQueueCommands();
  useStationTitle();
  usePlayPauseShortcut(view === null ? null : actions.togglePlay);

  if (view === null) return null;
  return <Player view={view} actions={actions} />;
}
