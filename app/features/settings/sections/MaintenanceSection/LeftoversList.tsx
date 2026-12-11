"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { DeleteButton } from "@components/ui/DeleteButton";
import { SectionLoading } from "@components/ui/SectionLoading";
import { useDeleteLeftover } from "@hooks/api/mutations/settings/useDownloadsFolder";
import { useLeftovers } from "@hooks/api/queries/useDiskUsage";
import { formatBytes, formatCount, formatMonthYear } from "@utils/formatters";

import { leftoverParts } from "./helpers";
import {
  diskRowNote,
  leftoverFile,
  leftoverFolder,
  leftoverName,
  leftoverRow,
  leftoversBox,
  leftoversNote,
  leftoverSize,
  leftoverWhen,
  statusLoadError,
} from "./styles";
import type { DiskLeftoverFile, LeftoversListProps } from "./types";

export function LeftoversList({ open }: LeftoversListProps) {
  const { t } = useTranslation("settings");
  const leftovers = useLeftovers(open);
  const deleteLeftover = useDeleteLeftover();
  const [pending, setPending] = useState<DiskLeftoverFile | null>(null);

  if (!open) return null;

  const data = leftovers.data;

  return (
    <>
      {leftovers.isLoading ? (
        <SectionLoading />
      ) : leftovers.isError ? (
        <span className={statusLoadError()}>{t("maintenance.disk.temp.leftovers.loadError")}</span>
      ) : data ? (
        data.waitingForDownloads ? (
          <span className={diskRowNote()}>{t("maintenance.disk.temp.leftovers.waiting")}</span>
        ) : (
          <div className={leftoversBox()}>
            {data.files.map((file) => {
              const parts = leftoverParts(file.path);
              return (
                <div key={file.path} className={leftoverRow()}>
                  <div className={leftoverName()}>
                    <span className={leftoverFile()} title={file.path}>
                      {parts.name}
                    </span>
                    {parts.folder ? <span className={leftoverFolder()}>{parts.folder}</span> : null}
                  </div>
                  <span className={leftoverSize()}>{formatBytes(file.sizeBytes)}</span>
                  <span className={leftoverWhen()}>{formatMonthYear(file.modifiedAt)}</span>
                  <DeleteButton
                    label={t("maintenance.disk.temp.leftovers.delete.action")}
                    onClick={() => setPending(file)}
                    disabled={deleteLeftover.isPending}
                  />
                </div>
              );
            })}
            {data.truncated ? (
              <div className={leftoversNote()}>
                {t("maintenance.disk.temp.leftovers.truncated", {
                  shown: formatCount(data.files.length),
                  total: formatCount(data.fileCount),
                })}
              </div>
            ) : null}
          </div>
        )
      ) : null}

      <ConfirmationModal
        isOpen={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) deleteLeftover.mutate({ path: pending.path });
          setPending(null);
        }}
        title={t("maintenance.disk.temp.leftovers.delete.confirmTitle")}
        message={
          pending
            ? t("maintenance.disk.temp.leftovers.delete.confirmMessage", {
                name: pending.path,
                size: formatBytes(pending.sizeBytes),
              })
            : ""
        }
        confirmText={t("maintenance.disk.temp.leftovers.delete.confirm")}
        variant="danger"
      />
    </>
  );
}
