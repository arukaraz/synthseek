"use client";

import { FolderMinus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { LockedAction } from "@components/ui/LockedAction";
import { useRemoveEmptyFolders } from "@hooks/api/mutations/settings/useDownloadsFolder";
import { useEmptyFolders } from "@hooks/api/queries/useDiskUsage";
import { formatCount } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { DISK_ANCHORS } from "./constants";
import { diskRowActions, quarantineValue, statusLoadError, statusLoading } from "./styles";

export function EmptyFoldersRow() {
  const { t } = useTranslation("settings");
  const folders = useEmptyFolders();
  const removeFolders = useRemoveEmptyFolders();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const data = folders.data;
  const action = t("maintenance.disk.temp.folders.action");

  return (
    <>
      <EngineRow
        anchor={DISK_ANCHORS.emptyFolders}
        label={t("maintenance.disk.temp.folders.label")}
        description={t("maintenance.disk.temp.folders.description")}
        control={
          folders.isLoading ? (
            <span className={statusLoading()}>{t("maintenance.disk.temp.loading")}</span>
          ) : folders.isError ? (
            <span className={statusLoadError()}>{t("maintenance.disk.temp.loadError")}</span>
          ) : data ? (
            <div className={diskRowActions()}>
              <span className={quarantineValue()}>
                {data.emptyCount > 0
                  ? t("maintenance.disk.temp.folders.value", {
                      empty: formatCount(data.emptyCount),
                      total: formatCount(data.folderCount),
                    })
                  : t("maintenance.disk.temp.folders.none")}
              </span>
              {data.emptyCount > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmOpen(true)}
                  disabled={removeFolders.isPending}
                >
                  <FolderMinus aria-hidden />
                  {action}
                </Button>
              ) : (
                <LockedAction label={action} hint={t("maintenance.disk.temp.folders.locked")}>
                  <span aria-hidden="true">
                    <Button variant="outline" size="sm" disabled>
                      <FolderMinus aria-hidden />
                      {action}
                    </Button>
                  </span>
                </LockedAction>
              )}
            </div>
          ) : null
        }
      />

      <ConfirmationModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          removeFolders.mutate();
          setConfirmOpen(false);
        }}
        title={t("maintenance.disk.temp.folders.confirmTitle", { count: data?.emptyCount ?? 0 })}
        message={t("maintenance.disk.temp.folders.confirmMessage")}
        confirmText={action}
        variant="danger"
      />
    </>
  );
}
