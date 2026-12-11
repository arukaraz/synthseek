"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { useDiskUsage } from "@hooks/api/queries/useDiskUsage";
import { formatBytes, formatCount } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { DISK_ANCHORS } from "./constants";
import { DiskFigure } from "./DiskFigure";
import { LeftoversList } from "./LeftoversList";
import { diskRowActions, diskRowNote, statusLoadError, statusLoading } from "./styles";

export function LeftoversRow() {
  const { t } = useTranslation("settings");
  const usage = useDiskUsage();
  const [open, setOpen] = useState(false);
  const leftovers = usage.data?.downloadsFolder.leftovers;
  const listable = Boolean(leftovers && !leftovers.waitingForDownloads && leftovers.fileCount > 0);

  return (
    <>
      <EngineRow
        anchor={DISK_ANCHORS.leftovers}
        label={t("maintenance.disk.temp.leftovers.label")}
        description={t("maintenance.disk.temp.leftovers.description")}
        control={
          usage.isLoading ? (
            <span className={statusLoading()}>{t("maintenance.disk.temp.loading")}</span>
          ) : usage.isError ? (
            <span className={statusLoadError()}>{t("maintenance.disk.temp.loadError")}</span>
          ) : !leftovers ? (
            <span className={diskRowNote()}>{t("maintenance.disk.use.states.unread")}</span>
          ) : leftovers.waitingForDownloads ? (
            <span className={diskRowNote()}>{t("maintenance.disk.temp.leftovers.waiting")}</span>
          ) : (
            <div className={diskRowActions()}>
              {leftovers.fileCount > 0 ? (
                <DiskFigure
                  value={formatCount(leftovers.fileCount)}
                  unit={t("maintenance.disk.temp.leftovers.unit", { count: leftovers.fileCount })}
                  detail={formatBytes(leftovers.sizeBytes)}
                />
              ) : (
                <DiskFigure value={t("maintenance.disk.temp.leftovers.none")} />
              )}
              {listable ? (
                <Button variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
                  {open ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}
                  {open
                    ? t("maintenance.disk.temp.leftovers.hide")
                    : t("maintenance.disk.temp.leftovers.show", { count: leftovers.fileCount })}
                </Button>
              ) : null}
            </div>
          )
        }
      />
      {listable ? <LeftoversList open={open} /> : null}
    </>
  );
}
