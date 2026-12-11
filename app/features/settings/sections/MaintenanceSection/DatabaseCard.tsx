"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useUpdateDatabaseCopiesKept } from "@hooks/api/mutations/settings/useDatabaseCopies";
import { useDatabaseUsage } from "@hooks/api/queries/useDiskUsage";
import { formatBytes, formatBytesParts, formatCount } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { SaveBar } from "../../components/SaveBar";
import { SettingsNumberInput } from "../../components/SettingsNumberInput";
import { useSettingsForm } from "../../hooks/useSettingsForm";
import { cardDivider, cardSectionHeader, fieldWarning, settingsCard } from "../../styles";
import { DISK_ANCHORS } from "./constants";
import { DiskFigure } from "./DiskFigure";
import { copiesToRemove } from "./helpers";
import { quarantineListHeader, statusLoadError, statusLoading } from "./styles";
import type { DatabaseCopiesDraft } from "./types";

export function DatabaseCard() {
  const { t } = useTranslation("settings");
  const database = useDatabaseUsage();
  const updateKept = useUpdateDatabaseCopiesKept();
  const data = database.data;
  const size = data ? formatBytesParts(data.sizeBytes) : null;

  const savedKeep = data?.copies.keep;
  const saved = useMemo<DatabaseCopiesDraft | undefined>(
    () => (savedKeep === undefined ? undefined : { keep: savedKeep }),
    [savedKeep]
  );
  const form = useSettingsForm(saved);
  const goingCount =
    data && form.draft && form.isDirty
      ? copiesToRemove(form.draft.keep, data.copies.count, data.copies.keepBounds.min)
      : 0;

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
            description={t("maintenance.disk.database.copies.description")}
            control={
              <DiskFigure
                value={formatCount(data.copies.count)}
                unit={t("maintenance.disk.database.copies.unit", { count: data.copies.count })}
                detail={formatBytes(data.copies.sizeBytes)}
              />
            }
          />

          {form.draft ? (
            <>
              <div role="separator" className={cardDivider()} />
              <EngineRow
                label={t("maintenance.disk.database.keep.label")}
                description={t("maintenance.disk.database.keep.description")}
                control={
                  <SettingsNumberInput
                    value={form.draft.keep}
                    onChange={(v) => form.setField("keep", v)}
                    min={data.copies.keepBounds.min}
                    max={data.copies.keepBounds.max}
                    step={1}
                    ariaLabel={t("maintenance.disk.database.keep.ariaLabel")}
                  />
                }
              />
              {goingCount > 0 ? (
                <p className={fieldWarning()} role="status">
                  {t("maintenance.disk.database.keep.warning", { count: goingCount })}
                </p>
              ) : null}
              <SaveBar
                isDirty={form.isDirty}
                isSaving={form.isSaving}
                onSave={() => form.save((payload) => updateKept.mutateAsync({ keep: payload.keep }))}
                onCancel={form.reset}
              />
            </>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
