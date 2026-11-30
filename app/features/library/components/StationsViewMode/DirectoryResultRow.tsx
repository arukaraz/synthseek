"use client";

import { Button } from "@components/ui/Button";
import { countryLabelFor } from "@utils/countries";
import { useTranslation } from "react-i18next";

import { joinMeta } from "../LibraryCard/helpers";
import { DIRECTORY_RESULT_TAGS } from "./constants";
import { stationFormatLabel, stationTagsLabel } from "./helpers";
import {
  directoryRow,
  directoryRowFormat,
  directoryRowMeta,
  directoryRowName,
  directoryRowStatus,
  directoryRowText,
} from "./styles";
import type { DirectoryResultRowProps } from "./types";

export function DirectoryResultRow({ station, added, pending, onAdd }: DirectoryResultRowProps) {
  const { t } = useTranslation("library");
  const meta = joinMeta([
    station.country === null ? null : countryLabelFor(station.country),
    stationTagsLabel(station.tags, DIRECTORY_RESULT_TAGS),
  ]);
  const format = stationFormatLabel(station, t, false);

  return (
    <li className={directoryRow()}>
      <div className={directoryRowText()}>
        <p className={directoryRowName()}>{station.name}</p>
        {meta.length > 0 ? <p className={directoryRowMeta()}>{meta}</p> : null}
      </div>
      {format === null ? null : <span className={directoryRowFormat()}>{format}</span>}
      {added || station.inList ? (
        <span className={directoryRowStatus()}>{t("stations.add.inList")}</span>
      ) : (
        <Button
          type="button"
          size="sm"
          onClick={onAdd}
          disabled={pending}
          aria-label={t("stations.add.addNamed", { name: station.name })}
        >
          {t("stations.add.rowAdd")}
        </Button>
      )}
    </li>
  );
}
