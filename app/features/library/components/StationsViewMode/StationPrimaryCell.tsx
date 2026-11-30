"use client";

import { ImagePlaceholder } from "@components/ui/ImagePlaceholder";
import { Play, RadioTower, Square } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  primaryCellArtwork,
  primaryCellPlay,
  primaryCellRow,
  primaryCellText,
  primaryCellTitle,
} from "../LibraryTable/styles";
import { isStationLive } from "./helpers";
import { StationLiveMark } from "./StationLiveMark";
import { stationNameLine } from "./styles";
import type { StationPrimaryCellProps } from "./types";

export function StationPrimaryCell({ station, actions }: StationPrimaryCellProps) {
  const { t } = useTranslation("library");
  const status = actions.statusOf(station.id);
  const live = isStationLive(status);

  return (
    <div className={primaryCellRow()}>
      <div className={primaryCellArtwork()}>
        <ImagePlaceholder size="sm" icon={RadioTower} />
        <button
          type="button"
          className={primaryCellPlay()}
          onClick={(event) => {
            event.stopPropagation();
            actions.onPlay(station);
          }}
          aria-label={t(live ? "stations.actions.stopNamed" : "stations.actions.playNamed", { name: station.name })}
        >
          {live ? <Square className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        </button>
      </div>
      <div className={primaryCellText()}>
        <div className={stationNameLine()}>
          <p className={primaryCellTitle()}>{station.name}</p>
          <StationLiveMark status={status} />
        </div>
      </div>
    </div>
  );
}
