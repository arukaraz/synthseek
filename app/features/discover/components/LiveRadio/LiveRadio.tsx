"use client";

import { RadioTower } from "lucide-react";
import { useTranslation } from "react-i18next";

import { FadeScroll } from "@components/FadeScroll";
import { WidgetFrame } from "@components/WidgetFrame";
import { useInternetRadioStations } from "@hooks/api/queries/internet-radio/useInternetRadioStations";
import { useStationPlayback } from "@hooks/ui/useStationPlayback";

import type { BoardWidgetProps } from "../ExploreBoard/types";
import { orbitBody } from "../Orbit/styles";
import { railScroller } from "../styles";
import { LIBRARY_STATIONS_HREF } from "./constants";
import { LiveRadioEmpty } from "./LiveRadioEmpty";
import { StationTile } from "./StationTile";
import { stationRail } from "./styles";

export function LiveRadio({ info }: BoardWidgetProps) {
  const { t } = useTranslation("discover");
  const { data, isLoading, isError } = useInternetRadioStations();
  const { toggleStation, statusOf } = useStationPlayback();
  const stations = data ?? [];

  return (
    <WidgetFrame
      icon={RadioTower}
      title={t("liveRadio.title")}
      subtitle={t("liveRadio.subtitle")}
      info={info}
      titleId="live-radio-heading"
      loading={isLoading}
      action={{
        label: t("categories.grid.seeAll"),
        ariaLabel: t("liveRadio.seeAllAriaLabel"),
        href: LIBRARY_STATIONS_HREF,
      }}
      note={isError ? t("board.loadError") : stations.length === 0 ? <LiveRadioEmpty /> : null}
    >
      <div className={orbitBody()}>
        <FadeScroll axis="x" arrows className={railScroller()} label={t("liveRadio.rail")}>
          <div className={stationRail()}>
            {stations.map((station) => (
              <StationTile
                key={station.id}
                station={station}
                status={statusOf(station.id)}
                onToggle={() => toggleStation(stations, station.id)}
              />
            ))}
          </div>
        </FadeScroll>
      </div>
    </WidgetFrame>
  );
}
