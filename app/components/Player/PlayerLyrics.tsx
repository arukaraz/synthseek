"use client";

import { ChevronDown, ChevronUp, LocateFixed, X } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { useMotionReduced } from "@hooks/ui/useMotionReduced";

import { activeLyricIndex, emptyReason, labelled, lyricDepth, lyricLineState } from "./helpers";
import {
  iconButton,
  lyricsBody,
  lyricsEmpty,
  lyricsLine,
  lyricsPane,
  lyricsReturn,
  lyricsScroll,
  lyricsUntimed,
} from "./styles";
import type { PlayerLyricsProps } from "./types";
import { useLyricFollow } from "./useLyricFollow";

export function PlayerLyrics({ view, actions, column, fold }: PlayerLyricsProps) {
  const { t } = useTranslation("player");
  const reduceMotion = useMotionReduced();
  const lines = view.lyrics?.lines ?? [];
  const synced = view.lyrics?.synced === true;
  const active = activeLyricIndex(view.lyrics, view.positionSeconds);
  const activeLine = useRef<HTMLElement | null>(null);
  const fit = column === undefined ? "stage" : "column";
  const mode = column === undefined ? "always" : column.autoScroll ? "reader" : "off";
  const { lost, returnToLine, scrollerRef } = useLyricFollow({ activeLine, active, reduceMotion, mode });

  const keepActive = (index: number) => (node: HTMLElement | null) => {
    if (index === active) activeLine.current = node;
  };

  return (
    <div className={lyricsPane({ fit })}>
      {lines.length === 0 ? (
        <p className={lyricsEmpty()}>{view.lyricsFailure ?? t(`lyrics.${emptyReason(view)}`)}</p>
      ) : (
        <div className={lyricsScroll()} ref={scrollerRef}>
          <div className={lyricsBody({ fit })}>
            {lines.map((line, index) => {
              const state = lyricLineState(view.lyrics, active, index);
              const depth = lyricDepth(active, index);
              const current = index === active && synced ? true : undefined;

              return synced && line.start !== null ? (
                <button
                  key={`${index}-${line.start}`}
                  type="button"
                  ref={keepActive(index)}
                  className={lyricsLine({ state, depth, seekable: true, fit })}
                  aria-current={current}
                  onClick={() => actions.seekTo((line.start ?? 0) / 1000)}
                >
                  {line.value}
                </button>
              ) : (
                <p key={`${index}-plain`} ref={keepActive(index)} className={lyricsLine({ state, depth, fit })}>
                  {line.value}
                </p>
              );
            })}
          </div>
        </div>
      )}
      {lines.length > 0 && !synced ? <p className={lyricsUntimed()}>{t("lyrics.untimed")}</p> : null}
      {column !== undefined && synced && lost ? (
        <button type="button" className={lyricsReturn()} onClick={returnToLine}>
          <LocateFixed className="size-4" aria-hidden />
          {t("lyrics.backToLine")}
        </button>
      ) : null}
      {column === undefined && fold !== undefined ? (
        <button
          type="button"
          ref={fold.buttonRef}
          className={iconButton({ size: "fold" })}
          onClick={fold.onToggle}
          aria-expanded={!fold.folded}
          {...labelled(t(fold.folded ? "controls.lyricsUnfold" : "controls.lyricsFold"))}
        >
          {fold.folded ? <ChevronUp className="size-7" /> : <ChevronDown className="size-7" />}
        </button>
      ) : null}
      {column === undefined && fold === undefined ? (
        <button
          type="button"
          className={iconButton({ size: "stage" })}
          onClick={actions.toggleLyrics}
          {...labelled(t("controls.lyricsClose"))}
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
