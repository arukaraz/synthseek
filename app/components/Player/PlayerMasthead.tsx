"use client";

import { useTranslation } from "react-i18next";

import { LiveLine } from "./LiveLine";
import { PlayerMoreMenu } from "./PlayerMoreMenu";
import { PlayGlyph } from "./PlayGlyph";
import { SkipButton } from "./SkipButton";
import { TrackCover } from "./TrackCover";
import { PLAYBACK_PROBLEM_ID } from "./constants";
import { labelledAfterContent, labelledBelow, liveStateText, playControlLabel, viewInitials } from "./helpers";
import {
  masthead,
  mastheadArtist,
  mastheadIdentity,
  mastheadNext,
  mastheadText,
  mastheadTitle,
  playButton,
} from "./styles";
import type { PlayerMastheadProps } from "./types";

export function PlayerMasthead({ view, actions, open, trailing }: PlayerMastheadProps) {
  const { t } = useTranslation("player");

  return (
    <div className={masthead()} data-cy="player">
      <button
        type="button"
        className={mastheadIdentity()}
        onClick={open?.onSelect ?? actions.toggleFullscreen}
        {...labelledAfterContent(open?.label ?? t("controls.openTrack"), [
          view.track.artworkUrl === null ? viewInitials(view) : null,
          view.track.title,
          view.track.artist,
          liveStateText(view, t),
        ])}
        data-player-open-track
      >
        <TrackCover
          initials={viewInitials(view)}
          tone={view.track.tone}
          size="masthead"
          artworkUrl={view.track.artworkUrl}
        />
        <span className={mastheadText()}>
          <span className={mastheadTitle()}>{view.track.title}</span>
          {view.live === null ? (
            <span className={mastheadArtist()}>{view.track.artist}</span>
          ) : (
            <LiveLine live={view.live} text={view.track.artist} textClassName={mastheadArtist()} />
          )}
        </span>
      </button>
      <button
        type="button"
        className={playButton({ size: "masthead" })}
        onClick={actions.togglePlay}
        aria-describedby={view.failing ? PLAYBACK_PROBLEM_ID : undefined}
        {...labelledBelow(playControlLabel(view, t))}
      >
        <PlayGlyph view={view} spin="size-4" face="size-3.5" />
      </button>
      <SkipButton view={view} actions={actions} direction="next" className={mastheadNext()} iconClassName="size-4" />
      {trailing ?? <PlayerMoreMenu view={view} actions={actions} compact />}
    </div>
  );
}
