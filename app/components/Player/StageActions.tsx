"use client";

import { MonitorSpeaker, Settings2, Users } from "lucide-react";
import { useTranslation } from "react-i18next";

import { FavouriteButton } from "./FavouriteButton";
import { LockedControl } from "./LockedControl";
import { LyricsToggle } from "./LyricsToggle";
import { PrivateSessionStatus } from "./PrivateSessionStatus";
import { ScrobbleStatus } from "./ScrobbleStatus";
import { UpgradeButton } from "./UpgradeButton";
import { labelled } from "./helpers";
import { iconButton } from "./styles";
import type { StageActionsProps } from "./types";

export function StageActions({ view, actions }: StageActionsProps) {
  const { t } = useTranslation("player");
  const live = view.live !== null;

  return (
    <>
      <FavouriteButton view={view} actions={actions} size="stage" />
      <UpgradeButton view={view} actions={actions} size="stage" />
      <PrivateSessionStatus active={view.privateSession} size="stage" onEnd={actions.endPrivateSession} />
      {live ? null : (
        <ScrobbleStatus
          state={view.scrobble}
          actionable={view.scrobbleActionable}
          lock={view.scrobbleLock}
          size="stage"
          onToggle={actions.toggleScrobbling}
        />
      )}
      <LyricsToggle view={view} actions={actions} pressed={view.lyricsOpen} />
      <button
        type="button"
        className={iconButton({ tone: view.settingsOpen ? "active" : "muted", size: "stage" })}
        onClick={actions.toggleSettings}
        {...labelled(t("controls.settings"))}
        aria-expanded={view.settingsOpen}
        data-player-settings-toggle
      >
        <Settings2 className="size-4" />
      </button>
      {live ? null : (
        <button
          type="button"
          className={iconButton({ tone: view.listening.live.length > 0 ? "favorite" : "muted", size: "stage" })}
          onClick={actions.toggleRoom}
          {...labelled(t("listening.title"))}
          aria-expanded={view.listening.roomOpen}
          data-player-room-toggle
        >
          <Users className="size-4" />
        </button>
      )}
      {live ? (
        <LockedControl icon={MonitorSpeaker} label={t("controls.devices")} size="stage" iconClassName="size-4" />
      ) : (
        <button
          type="button"
          className={iconButton({ tone: view.activeDevice.local ? "muted" : "remote", size: "stage" })}
          onClick={actions.toggleDevices}
          {...labelled(t("controls.devices"))}
          aria-expanded={view.devicesOpen}
          data-player-devices-toggle
        >
          <MonitorSpeaker className="size-4" />
        </button>
      )}
    </>
  );
}
