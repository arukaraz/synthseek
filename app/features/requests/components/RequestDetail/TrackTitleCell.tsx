"use client";

import { RequestStatus } from "@api/__generated__/types";
import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { useTapTrigger } from "@hooks/ui/useTapTrigger";

import {
  explicitMark,
  trackArtistLine,
  trackInlineStatus,
  trackLinkedArtist,
  trackLinkedCount,
  trackLinkedLabel,
  trackLinkedLine,
  trackTitleButton,
  trackTitleLabel,
  trackTitleText,
} from "./styles";
import { TrackStatusCell } from "./TrackStatusCell";
import type { TrackTitleCellProps } from "./types";

export function TrackTitleCell({ track, home, expanded, onToggle }: TrackTitleCellProps) {
  const { t } = useTranslation("requests");
  const trigger = useTapTrigger();
  const tone =
    track.status === RequestStatus.enum.complete
      ? "done"
      : track.status === RequestStatus.enum.failed || track.status === RequestStatus.enum.cancelled
        ? "muted"
        : "default";

  return (
    <div className="min-w-0">
      <button type="button" className={trackTitleButton()} aria-expanded={expanded} onClick={onToggle}>
        <span className={trackTitleText({ tone })}>
          <span className={trackTitleLabel()}>{track.title}</span>
          {track.explicit ? (
            <span className={explicitMark()} title={t("tracks.explicit")}>
              E
            </span>
          ) : null}
        </span>
        <span className={trackArtistLine()}>{track.credited_artist}</span>
      </button>
      {home === null ? null : (
        <span className={trackLinkedLine()}>
          <span className={trackLinkedLabel()}>{t("tracks.linkedFrom", { album: home.name })}</span>
          {home.artist === null ? null : (
            <span className={trackLinkedArtist()}>{t("tracks.linkedEditionArtist", { artist: home.artist })}</span>
          )}
          {home.songs === null ? null : (
            <span className={trackLinkedCount()}>{t("tracks.linkedEditionSongs", { count: home.songs })}</span>
          )}
          <InfoTooltip
            description={t("tracks.linkedInfo", { album: home.name })}
            trigger={trigger}
            side="top"
            align="start"
          />
        </span>
      )}
      <div className={trackInlineStatus()}>
        <TrackStatusCell track={track} />
      </div>
    </div>
  );
}
