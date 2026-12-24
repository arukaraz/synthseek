"use client";

import { cn } from "@utils/cn";
import { Info, Maximize, MonitorSpeaker } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useMediaQuery } from "@hooks/ui/useMediaQuery";

import { FavouriteButton } from "./FavouriteButton";
import { LiveLine } from "./LiveLine";
import { PlayerExtraControls } from "./PlayerExtraControls";
import { PlayerMoreMenu } from "./PlayerMoreMenu";
import { PlayerTransport } from "./PlayerTransport";
import { PlayerWave } from "./PlayerWave";
import { RatingButton } from "./RatingButton";
import { TrackCover } from "./TrackCover";
import { UpgradeButton } from "./UpgradeButton";
import { TOUCH_SHORT_LANDSCAPE_QUERY } from "./constants";
import { formatClock, labelled, labelledAfterContent, percentOf, viewInitials } from "./helpers";
import {
  bar,
  barTop,
  barDesktopExtras,
  barDeviceLine,
  barExtras,
  barCoverButton,
  barIdentity,
  barNameButton,
  barNameRow,
  barTextColumn,
  barMobileProgress,
  barMobileProgressFill,
  barProgress,
  barSourceChip,
  barSubtitle,
  barSubtitleAlbum,
  barSubtitleRow,
  barTitle,
  barTrack,
  barTransport,
  clock,
  iconButton,
  progressVars,
} from "./styles";
import type { PlayerBarProps } from "./types";

export function PlayerBar({ view, actions, placement = "dock" }: PlayerBarProps) {
  const { t } = useTranslation("player");
  const progress = percentOf(view.positionSeconds, view.track.durationSeconds);
  const phoneSideways = useMediaQuery(TOUCH_SHORT_LANDSCAPE_QUERY);

  return (
    <div className={bar({ placement })} data-part="player-bar" data-placement={placement}>
      {placement === "dock" && view.live === null ? (
        <div className={barMobileProgress()} style={progressVars(progress)}>
          <div className={barMobileProgressFill()} />
        </div>
      ) : null}

      <div className={barTop()} data-names-area="bar-top">
        <div className={barIdentity({ placement })} data-bar-area="identity">
          <span className={barTrack()} data-bar-area="track">
            <button
              type="button"
              className={barCoverButton()}
              onClick={actions.toggleFullscreen}
              {...labelledAfterContent(t("controls.openTrack"), [
                view.track.artworkUrl === null ? viewInitials(view) : null,
              ])}
              data-player-open-track
            >
              <TrackCover
                initials={viewInitials(view)}
                tone={view.track.tone}
                size="bar"
                artworkUrl={view.track.artworkUrl}
              />
            </button>
            <span className={barTextColumn()}>
              <span className={barNameRow()}>
                <button type="button" className={barNameButton()} onClick={actions.toggleFullscreen} tabIndex={-1}>
                  <span className={barTitle()}>{view.track.title}</span>
                </button>
                {placement === "dock" ? (
                  <button
                    type="button"
                    className={cn(
                      iconButton({ tone: view.chainVisible ? "remote" : "muted", size: "inline" }),
                      "@max-player:hidden"
                    )}
                    onClick={actions.toggleChain}
                    {...labelled(t("controls.chain"))}
                    aria-pressed={view.chainVisible}
                  >
                    <Info className="size-3.5" />
                  </button>
                ) : null}
              </span>
              <span className={cn(barSubtitleRow(), view.activeDevice.local ? undefined : "hidden")}>
                {view.live === null ? (
                  <span className={barSubtitle()}>
                    {view.track.artist}
                    <span className={barSubtitleAlbum()}> · {view.track.album}</span>
                  </span>
                ) : (
                  <LiveLine live={view.live} text={view.track.artist} textClassName={barSubtitle()} />
                )}
                {view.chain.source !== null && !view.chain.source.local ? (
                  <span className={barSourceChip()} title={`${t("chain.source")} · ${view.chain.source.label}`}>
                    {view.chain.source.label}
                  </span>
                ) : null}
              </span>
              <span className={barDeviceLine({ remote: !view.activeDevice.local })}>
                <MonitorSpeaker className="size-3.5 shrink-0" />
                {view.activeDevice.name}
              </span>
            </span>
          </span>
          <FavouriteButton view={view} actions={actions} className="@player:grid hidden" />
          {placement === "dock" ? (
            <RatingButton key={view.track.id} view={view} actions={actions} className="@player:grid hidden" />
          ) : null}
          <UpgradeButton view={view} actions={actions} className="@player:grid hidden" />
        </div>

        <div className={barTransport()} data-bar-area="transport">
          <FavouriteButton view={view} actions={actions} className="@player:hidden" />
          {placement === "dock" ? (
            <RatingButton key={`narrow-${view.track.id}`} view={view} actions={actions} className="@player:hidden" />
          ) : null}
          <PlayerTransport view={view} actions={actions} size="bar" joined={placement === "dock"} />
        </div>

        <div className={barExtras()} data-names-area="bar-extras">
          <div className={barDesktopExtras()} data-bar-area="desktop-extras">
            <PlayerExtraControls view={view} actions={actions} besideMoreMenu />
          </div>
          <button
            type="button"
            className={cn(iconButton(), "@player:grid hidden")}
            onClick={actions.toggleFullscreen}
            {...labelled(t("controls.fullscreenOpen"))}
            data-player-fullscreen-toggle
          >
            <Maximize className="size-4" />
          </button>
          {placement === "dock" && phoneSideways ? null : (
            <PlayerMoreMenu view={view} actions={actions} compact={placement === "header"} />
          )}
          <PlayerMoreMenu view={view} actions={actions} layout="wide" compact={placement === "header"} />
        </div>
      </div>

      <div className={barProgress()}>
        {view.live === null ? (
          <span className={clock({ align: "right" })}>{formatClock(view.positionSeconds)}</span>
        ) : null}
        <PlayerWave view={view} actions={actions} size="bar" />
        {view.live === null ? <span className={clock()}>{formatClock(view.track.durationSeconds)}</span> : null}
      </div>
    </div>
  );
}
