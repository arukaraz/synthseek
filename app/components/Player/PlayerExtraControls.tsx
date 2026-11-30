"use client";

import { cn } from "@utils/cn";
import { ListMusic, Mic2, MonitorSpeaker, Repeat, Repeat1, Settings2, Shuffle } from "lucide-react";
import { useTranslation } from "react-i18next";

import { MODE_MENU_ICON, RESTORE_MODE_ICON } from "./constants";
import { labelled } from "./helpers";
import { LockedControl } from "./LockedControl";
import { PlayerVolume } from "./PlayerVolume";
import { PrivateSessionStatus } from "./PrivateSessionStatus";
import { ScrobbleStatus } from "./ScrobbleStatus";
import { iconButton } from "./styles";
import type { PlayerExtraControlsProps } from "./types";

export function PlayerExtraControls({
  view,
  actions,
  omitTransport = false,
  onStage = false,
  besideMoreMenu = false,
}: PlayerExtraControlsProps) {
  const { t } = useTranslation("player");
  const live = view.live !== null;

  return (
    <>
      {omitTransport ? null : live ? (
        <>
          <LockedControl
            icon={Shuffle}
            label={t("controls.shuffle")}
            className="@player:hidden"
            iconClassName="size-5"
          />
          <LockedControl
            icon={Repeat}
            label={t("controls.repeat.off")}
            className="@player:hidden"
            iconClassName="size-5"
          />
        </>
      ) : (
        <>
          <button
            type="button"
            className={cn(iconButton({ tone: view.shuffle ? "active" : "muted" }), "@player:hidden")}
            onClick={actions.toggleShuffle}
            {...labelled(t("controls.shuffle"))}
            aria-pressed={view.shuffle}
          >
            <Shuffle className="size-5" />
          </button>
          <button
            type="button"
            className={cn(iconButton({ tone: view.repeat === "off" ? "muted" : "active" }), "@player:hidden")}
            onClick={actions.cycleRepeat}
            {...labelled(t(`controls.repeat.${view.repeat}`))}
          >
            {view.repeat === "one" ? <Repeat1 className="size-5" /> : <Repeat className="size-5" />}
          </button>
        </>
      )}
      {besideMoreMenu ? null : (
        <PrivateSessionStatus active={view.privateSession} size="bar" onEnd={actions.endPrivateSession} />
      )}
      {live ? null : (
        <ScrobbleStatus
          state={view.scrobble}
          actionable={view.scrobbleActionable}
          lock={view.scrobbleLock}
          size="bar"
          onToggle={actions.toggleScrobbling}
        />
      )}
      {live ? (
        <LockedControl
          icon={Mic2}
          label={t("controls.lyrics")}
          reason="noLyrics"
          iconClassName="@player:size-4 size-5"
        />
      ) : (
        <button
          type="button"
          className={iconButton({ tone: view.lyricsOpen ? "active" : "muted" })}
          onClick={actions.openLyrics}
          {...labelled(t("controls.lyrics"))}
        >
          <Mic2 className="@player:size-4 size-5" />
        </button>
      )}
      {view.mode === "mini" ? null : (
        <button
          type="button"
          className={iconButton({ tone: view.settingsOpen ? "active" : "muted" })}
          onClick={actions.toggleSettings}
          aria-expanded={view.settingsOpen}
          data-player-settings-toggle
          {...labelled(t("controls.settings"))}
        >
          <Settings2 className="@player:size-4 size-5" />
        </button>
      )}
      <PlayerVolume view={view} actions={actions} size="bar" />
      {view.mode === "mini" || onStage ? null : live ? (
        <LockedControl icon={ListMusic} label={t("queue.title")} iconClassName="@player:size-4 size-5" />
      ) : (
        <button
          type="button"
          className={iconButton({ tone: view.queueOpen ? "active" : "muted" })}
          onClick={actions.toggleQueue}
          aria-expanded={view.queueOpen}
          data-player-queue-toggle
          {...labelled(t("queue.title"))}
        >
          <ListMusic className="@player:size-4 size-5" />
        </button>
      )}
      {besideMoreMenu ? null : live ? (
        <LockedControl icon={MonitorSpeaker} label={t("controls.devices")} iconClassName="@player:size-4 size-5" />
      ) : (
        <button
          type="button"
          className={iconButton({ tone: view.activeDevice.local ? "muted" : "remote" })}
          onClick={actions.toggleDevices}
          {...labelled(t("controls.devices"))}
          aria-expanded={view.devicesOpen}
          data-player-devices-toggle
        >
          <MonitorSpeaker className="@player:size-4 size-5" />
        </button>
      )}
      {onStage || besideMoreMenu ? null : view.mode === "normal" ? (
        <button
          type="button"
          className={iconButton()}
          onClick={actions.toggleModes}
          {...labelled(t("controls.modes"))}
          aria-expanded={view.modesOpen}
          data-player-modes-toggle
        >
          <MODE_MENU_ICON className="@player:size-4 size-5" />
        </button>
      ) : (
        <button
          type="button"
          className={iconButton({ tone: "active" })}
          onClick={() => actions.selectMode("normal")}
          {...labelled(view.mode === "mini" ? t("controls.exitMini") : t("controls.restoreMode"))}
        >
          <RESTORE_MODE_ICON className="@player:size-4 size-5" />
        </button>
      )}
    </>
  );
}
