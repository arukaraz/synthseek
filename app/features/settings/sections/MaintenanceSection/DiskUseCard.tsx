"use client";

import { useTranslation } from "react-i18next";

import { useDiskUsage } from "@hooks/api/queries/useDiskUsage";

import { cardSectionHeader, settingsCard } from "../../styles";
import { DISK_USE_GROUP_KEYS } from "./constants";
import { DiskUseGroup } from "./DiskUseGroup";
import { diskUseGroups, diskUseScale } from "./helpers";
import { quarantineListHeader, statusLoadError, statusLoading } from "./styles";

export function DiskUseCard() {
  const { t } = useTranslation("settings");
  const usage = useDiskUsage();
  const groups = usage.data ? diskUseGroups(usage.data) : null;
  const scaleBytes = groups ? diskUseScale(groups) : 1;

  return (
    <div className={settingsCard()}>
      {usage.isLoading ? (
        <span className={statusLoading()}>{t("maintenance.disk.use.loading")}</span>
      ) : usage.isError ? (
        <span className={statusLoadError()}>{t("maintenance.disk.use.loadError")}</span>
      ) : groups ? (
        <>
          <div className={quarantineListHeader()}>
            <span className={cardSectionHeader()}>{t("maintenance.disk.use.title")}</span>
          </div>
          {DISK_USE_GROUP_KEYS.map((group) => (
            <DiskUseGroup key={group} group={group} rows={groups[group]} scaleBytes={scaleBytes} />
          ))}
        </>
      ) : null}
    </div>
  );
}
