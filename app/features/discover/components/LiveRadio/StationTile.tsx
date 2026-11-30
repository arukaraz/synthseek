"use client";

import { AudioLines, Play, Square } from "lucide-react";
import { useTranslation } from "react-i18next";

import { CoverArt } from "../WidgetRow/CoverArt";
import { markOf, tagsOf } from "./helpers";
import {
  stationCover,
  stationMark,
  stationMarkText,
  stationName,
  stationOpen,
  stationPlay,
  stationTags,
  stationTile,
} from "./styles";
import type { StationTileProps } from "./types";

export function StationTile({ station, status, onToggle }: StationTileProps) {
  const { t } = useTranslation(["discover", "player"]);
  const mark = markOf(status);
  const tags = tagsOf(station);

  return (
    <article className={stationTile()}>
      <span className={stationCover()}>
        <CoverArt src={null} seed={station.id} sizes="200px" />
        <span className={stationPlay()} aria-hidden>
          {mark === "live" ? <Square /> : <Play />}
        </span>
        {mark === "live" ? (
          <span className={stationMark({ tone: "live" })}>
            <AudioLines className="size-3 shrink-0" aria-hidden />
            <span className={stationMarkText()}>{t("player:live.badge")}</span>
          </span>
        ) : null}
        {mark === "failed" ? (
          <span className={stationMark({ tone: "failed" })} title={t("player:live.notResponding")}>
            <span className={stationMarkText()}>{t("liveRadio.noSignal")}</span>
          </span>
        ) : null}
      </span>
      <button
        type="button"
        className={stationOpen()}
        aria-label={t(mark === "live" ? "liveRadio.stop" : "liveRadio.play", { name: station.name })}
        onClick={onToggle}
      >
        <span className={stationName()} title={station.name}>
          {station.name}
        </span>
      </button>
      <span className={stationTags()} title={tags}>
        {tags}
      </span>
    </article>
  );
}
