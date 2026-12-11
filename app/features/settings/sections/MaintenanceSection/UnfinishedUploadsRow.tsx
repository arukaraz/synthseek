"use client";

import { useTranslation } from "react-i18next";

import { useDiskUsage } from "@hooks/api/queries/useDiskUsage";
import { formatBytesParts } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { DISK_ANCHORS } from "./constants";
import { DiskFigure } from "./DiskFigure";
import { diskRowNote, statusLoadError, statusLoading } from "./styles";

export function UnfinishedUploadsRow() {
  const { t } = useTranslation("settings");
  const usage = useDiskUsage();
  const uploads = usage.data?.dataFolder.unfinishedUploads;
  const size = uploads ? formatBytesParts(uploads.sizeBytes) : null;

  return (
    <EngineRow
      anchor={DISK_ANCHORS.unfinishedUploads}
      label={t("maintenance.disk.temp.uploads.label")}
      description={t("maintenance.disk.temp.uploads.description")}
      control={
        usage.isLoading ? (
          <span className={statusLoading()}>{t("maintenance.disk.temp.loading")}</span>
        ) : usage.isError ? (
          <span className={statusLoadError()}>{t("maintenance.disk.temp.loadError")}</span>
        ) : uploads && size ? (
          <DiskFigure
            value={size.value}
            unit={size.unit}
            detail={t("maintenance.disk.use.detail.batches", { count: uploads.batchCount })}
          />
        ) : (
          <span className={diskRowNote()}>{t("maintenance.disk.use.states.unread")}</span>
        )
      }
    />
  );
}
