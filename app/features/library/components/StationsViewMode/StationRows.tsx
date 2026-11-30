"use client";

import { ImagePlaceholder } from "@components/ui/ImagePlaceholder";
import { ListPositionContext } from "@hooks/ui/useListPosition";
import { listPositionOf } from "@utils/list-position";
import { RadioTower } from "lucide-react";
import { useTranslation } from "react-i18next";

import { joinMeta } from "../LibraryCard/helpers";
import { LibraryListRow } from "../LibraryCard/LibraryListRow";
import { trackRowList } from "../LibraryTrackRows/styles";
import { STATION_ROW_TAGS } from "./constants";
import { isStationLive, stationFormatLabel, stationTagsLabel } from "./helpers";
import { StationActionsCell } from "./StationActionsCell";
import { StationLiveMark } from "./StationLiveMark";
import { stationRowTrailing } from "./styles";
import type { StationRowsProps } from "./types";

export function StationRows({ stations, actions }: StationRowsProps) {
  const { t } = useTranslation("library");

  return (
    <ul className={trackRowList()} aria-label={t("page.tabs.stations")}>
      {stations.map((station, index) => {
        const status = actions.statusOf(station.id);
        return (
          <ListPositionContext.Provider key={station.id} value={listPositionOf(index, stations.length)}>
            <LibraryListRow
              title={station.name}
              subtitle={joinMeta([
                stationTagsLabel(station.tags, STATION_ROW_TAGS),
                stationFormatLabel(station, t, true),
              ])}
              openLabel={t(isStationLive(status) ? "stations.actions.stopNamed" : "stations.actions.playNamed", {
                name: station.name,
              })}
              artwork={<ImagePlaceholder size="md" icon={RadioTower} />}
              highlighted={isStationLive(status)}
              onOpen={() => actions.onPlay(station)}
              trailing={
                <div className={stationRowTrailing()}>
                  <StationLiveMark status={status} />
                  <StationActionsCell station={station} actions={actions} />
                </div>
              }
            />
          </ListPositionContext.Provider>
        );
      })}
    </ul>
  );
}
