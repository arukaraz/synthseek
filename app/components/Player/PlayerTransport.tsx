"use client";

import { cn } from "@utils/cn";
import { Repeat, Repeat1, Shuffle, Square } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LockedControl } from "./LockedControl";
import { PlayGlyph } from "./PlayGlyph";
import { PlayStopBadge } from "./PlayStopBadge";
import { SkipButton } from "./SkipButton";
import { PLAYBACK_PROBLEM_ID, TRANSPORT_METRICS } from "./constants";
import { labelled, labelledBelow, playControlLabel } from "./helpers";
import { iconButton, playButton, transportSide } from "./styles";
import type { PlayerTransportProps } from "./types";

export function PlayerTransport({ view, actions, size, joined = false }: PlayerTransportProps) {
  const { t } = useTranslation("player");
  const metrics = TRANSPORT_METRICS[size];
  const badgeSize = size === "bar" ? "bar" : size === "stage" ? "stage" : null;
  const pill = joined ? badgeSize : null;
  const live = view.live !== null;

  return (
    <>
      <div className={transportSide({ layout: metrics.sides, at: "start" })} data-transport-side>
        {live ? (
          <LockedControl
            icon={Shuffle}
            label={t("controls.shuffle")}
            size={metrics.side}
            className={metrics.folds}
            iconClassName={metrics.mark}
          />
        ) : (
          <button
            type="button"
            className={cn(iconButton({ tone: view.shuffle ? "active" : "muted", size: metrics.side }), metrics.folds)}
            onClick={actions.toggleShuffle}
            {...labelled(t("controls.shuffle"))}
            aria-pressed={view.shuffle}
          >
            <Shuffle className={metrics.mark} />
          </button>
        )}
        {pill === null && !live ? (
          <button
            type="button"
            className={cn(iconButton({ size: metrics.side }), metrics.folds)}
            onClick={actions.stop}
            disabled={view.stopped}
            {...labelled(t("controls.stop"))}
          >
            <Square className={cn(metrics.mark, "fill-current")} />
          </button>
        ) : null}
        <SkipButton
          view={view}
          actions={actions}
          direction="previous"
          size={metrics.skip}
          className={metrics.folds}
          iconClassName={metrics.arrow}
        />
      </div>
      {pill === null ? (
        <button
          type="button"
          className={playButton({ size: metrics.play })}
          onClick={actions.togglePlay}
          aria-describedby={view.failing ? PLAYBACK_PROBLEM_ID : undefined}
          {...labelledBelow(playControlLabel(view, t))}
        >
          <PlayGlyph view={view} spin={metrics.arrow} face={metrics.face} />
        </button>
      ) : (
        <PlayStopBadge
          view={view}
          actions={actions}
          size={pill}
          arrow={metrics.arrow}
          face={metrics.face}
          folds={metrics.folds}
        />
      )}
      <div className={transportSide({ layout: metrics.sides, at: "end" })} data-transport-side>
        <SkipButton view={view} actions={actions} direction="next" size={metrics.skip} iconClassName={metrics.arrow} />
        {live ? (
          <LockedControl
            icon={Repeat}
            label={t("controls.repeat.off")}
            size={metrics.side}
            className={metrics.folds}
            iconClassName={metrics.mark}
          />
        ) : (
          <button
            type="button"
            className={cn(
              iconButton({ tone: view.repeat === "off" ? "muted" : "active", size: metrics.side }),
              metrics.folds
            )}
            onClick={actions.cycleRepeat}
            {...labelled(t(`controls.repeat.${view.repeat}`))}
          >
            {view.repeat === "one" ? <Repeat1 className={metrics.mark} /> : <Repeat className={metrics.mark} />}
          </button>
        )}
      </div>
    </>
  );
}
