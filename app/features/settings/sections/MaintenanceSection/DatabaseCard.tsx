"use client";

import { useTranslation } from "react-i18next";

import { useDatabaseUsage } from "@hooks/api/queries/useDiskUsage";
import { formatBytes, formatBytesParts, formatCount } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { cardSectionHeader, settingsCard } from "../../styles";
import { DISK_ANCHORS } from "./constants";
import { DiskFigure } from "./DiskFigure";
import { quarantineListHeader, statusLoadError, statusLoading } from "./styles";

export function DatabaseCard() {
  const { t } = useTranslation("settings");
  const database = useDatabaseUsage();
  const data = database.data;
  const size = data ? formatBytesParts(data.sizeBytes) : null;

  return (
    <div className={settingsCard()} data-anchor-target={DISK_ANCHORS.database}>
      {database.isLoading ? (
        <span className={statusLoading()}>{t("maintenance.disk.database.loading")}</span>
      ) : database.isError ? (
        <span className={statusLoadError()}>{t("maintenance.disk.database.loadError")}</span>
      ) : data && size ? (
        <>
          <div className={quarantineListHeader()}>
            <span className={cardSectionHeader()}>{t("maintenance.disk.database.title")}</span>
          </div>

          <EngineRow
            label={t("maintenance.disk.database.size.label")}
            description={t("maintenance.disk.database.size.description")}
            control={<DiskFigure value={size.value} unit={size.unit} />}
          />
          <EngineRow
            anchor={DISK_ANCHORS.databaseCopies}
            label={t("maintenance.disk.database.copies.label")}
            description={t("maintenance.disk.database.copies.description", { count: data.copies.keep })}
            control={
              <DiskFigure
                value={formatCount(data.copies.count)}
                unit={t("maintenance.disk.database.copies.unit", { count: data.copies.count })}
                detail={formatBytes(data.copies.sizeBytes)}
              />
            }
          />
        </>
      ) : null}
    </div>
  );
}
