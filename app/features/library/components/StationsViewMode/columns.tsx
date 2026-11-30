"use client";

import type { ColumnDef } from "@components/ui/Table";
import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import { countryLabelFor } from "@utils/countries";

import { pathCellEmpty, pathCellText } from "../LibraryTable/styles";
import { STATION_EMPTY_CELL, STATION_TABLE_TAGS } from "./constants";
import { stationFormatLabel, stationTagsLabel } from "./helpers";
import { StationActionsCell } from "./StationActionsCell";
import { StationPrimaryCell } from "./StationPrimaryCell";
import type { StationColumnOptions } from "./types";

export function buildStationColumns({ actions, t }: StationColumnOptions): ColumnDef<RadioStation>[] {
  return [
    {
      key: "station",
      header: t("page.columns.station"),
      cell: (station) => <StationPrimaryCell station={station} actions={actions} />,
      className: "w-[38%]",
    },
    {
      key: "tags",
      header: t("page.columns.tags"),
      cell: (station) => {
        const tags = stationTagsLabel(station.tags, STATION_TABLE_TAGS);
        return tags.length === 0 ? (
          <span className={pathCellEmpty()}>{STATION_EMPTY_CELL}</span>
        ) : (
          <span className={pathCellText()}>{tags}</span>
        );
      },
      className: "hidden w-[26%] md:table-cell",
    },
    {
      key: "country",
      header: t("page.columns.country"),
      cell: (station) =>
        station.country === null ? (
          <span className={pathCellEmpty()}>{STATION_EMPTY_CELL}</span>
        ) : (
          <span className={pathCellText()}>{countryLabelFor(station.country)}</span>
        ),
      className: "hidden w-[16%] sm:table-cell",
    },
    {
      key: "format",
      header: t("page.columns.format"),
      cell: (station) => {
        const format = stationFormatLabel(station, t, false);
        return format === null ? (
          <span className={pathCellEmpty()}>{STATION_EMPTY_CELL}</span>
        ) : (
          <span className={pathCellText()}>{format}</span>
        );
      },
      className: "hidden w-[16%] lg:table-cell",
    },
    {
      key: "actions",
      header: <span className="sr-only">{t("page.columns.actions")}</span>,
      cell: (station) => <StationActionsCell station={station} actions={actions} />,
      className: "w-[4%]",
    },
  ];
}
