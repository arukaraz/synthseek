"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { DeleteButton } from "@components/ui/DeleteButton";
import { LockedAction } from "@components/ui/LockedAction";
import { useClearCatalogData } from "@hooks/api/mutations/settings/useCatalogData";
import { useCatalogData } from "@hooks/api/queries/useDiskUsage";
import { formatBytes, formatCount } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { cardSectionHeader, settingsCard } from "../../styles";
import { DISK_ANCHORS } from "./constants";
import { DiskFigure } from "./DiskFigure";
import { quarantineListHeader, statusLoadError, statusLoading } from "./styles";

export function CatalogCard() {
  const { t } = useTranslation("settings");
  const catalog = useCatalogData();
  const clearCatalog = useClearCatalogData();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const data = catalog.data;

  return (
    <div className={settingsCard()} data-anchor-target={DISK_ANCHORS.catalog}>
      {catalog.isLoading ? (
        <span className={statusLoading()}>{t("maintenance.disk.catalog.loading")}</span>
      ) : catalog.isError ? (
        <span className={statusLoadError()}>{t("maintenance.disk.catalog.loadError")}</span>
      ) : data ? (
        <>
          <div className={quarantineListHeader()}>
            <span className={cardSectionHeader()}>{t("maintenance.disk.catalog.title")}</span>
            {data.entryCount > 0 ? (
              <DeleteButton
                shape="outline"
                label={t("maintenance.disk.catalog.clear.action")}
                onClick={() => setConfirmOpen(true)}
                disabled={clearCatalog.isPending}
              />
            ) : (
              <LockedAction
                label={t("maintenance.disk.catalog.clear.action")}
                hint={t("maintenance.disk.catalog.clear.locked")}
              >
                <span aria-hidden="true">
                  <DeleteButton shape="outline" label={t("maintenance.disk.catalog.clear.action")} disabled />
                </span>
              </LockedAction>
            )}
          </div>

          <EngineRow
            label={t("maintenance.disk.catalog.answers.label")}
            description={t("maintenance.disk.catalog.answers.description")}
            control={
              <DiskFigure
                value={formatCount(data.entryCount)}
                detail={
                  data.sizeBytes > 0
                    ? t("maintenance.disk.catalog.answers.inDatabase", { size: formatBytes(data.sizeBytes) })
                    : t("maintenance.disk.catalog.answers.empty")
                }
              />
            }
          />

          <ConfirmationModal
            isOpen={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            onConfirm={() => {
              clearCatalog.mutate();
              setConfirmOpen(false);
            }}
            title={t("maintenance.disk.catalog.clear.confirmTitle")}
            message={t("maintenance.disk.catalog.clear.confirmMessage")}
            confirmText={t("maintenance.disk.catalog.clear.confirm")}
            variant="danger"
          />
        </>
      ) : null}
    </div>
  );
}
