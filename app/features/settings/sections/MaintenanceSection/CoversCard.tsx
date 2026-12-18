"use client";

import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { DeleteButton } from "@components/ui/DeleteButton";
import { LockedAction } from "@components/ui/LockedAction";
import { useClearCovers, useUpdateArtworkCacheMaxSize } from "@hooks/api/mutations/settings/useCovers";
import { useCoversStatus } from "@hooks/api/queries/useDiskUsage";
import { useSettings } from "@hooks/api/queries/useSettings";
import { formatBytes, formatCount } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { SaveBar } from "../../components/SaveBar";
import { SettingsNumberInput } from "../../components/SettingsNumberInput";
import { useSettingsForm } from "../../hooks/useSettingsForm";
import { cardDivider, cardSectionHeader, fieldWarning, settingsCard } from "../../styles";
import { COVERS_LIMIT_STEP_GB, COVERS_LIMIT_UNIT, DISK_ANCHORS } from "./constants";
import { CoverArtWriting } from "./CoverArtWriting";
import { coversBytesToRemove, formatCoversLimit, gigabytesToMebibytes, mebibytesToGigabytes } from "./helpers";
import { coversBusy, quarantineListHeader, quarantineValue, statusLoadError, statusLoading } from "./styles";
import type { CoversLimitDraft } from "./types";

export function CoversCard() {
  const { t } = useTranslation("settings");
  const settings = useSettings();
  const covers = useCoversStatus();
  const clearCovers = useClearCovers();
  const updateLimit = useUpdateArtworkCacheMaxSize();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const savedMebibytes = settings.data?.system.artworkCacheMaxSizeMb;
  const saved = useMemo<CoversLimitDraft | undefined>(
    () => (savedMebibytes === undefined ? undefined : { limitGb: mebibytesToGigabytes(savedMebibytes) }),
    [savedMebibytes]
  );
  const form = useSettingsForm(saved);

  const status = covers.data;
  const counting = status ? !status.ready : false;
  const bytesToRemove =
    status && status.ready && form.draft && savedMebibytes !== undefined
      ? coversBytesToRemove(form.draft.limitGb, savedMebibytes, status.sizeBytes, status.limit.trimToFraction)
      : 0;

  return (
    <div className={settingsCard()} data-anchor-target={DISK_ANCHORS.covers}>
      {covers.isLoading ? (
        <span className={statusLoading()}>{t("maintenance.disk.covers.loading")}</span>
      ) : covers.isError ? (
        <span className={statusLoadError()}>{t("maintenance.disk.covers.loadError")}</span>
      ) : status ? (
        <>
          <div className={quarantineListHeader()}>
            <span className={cardSectionHeader()}>{t("maintenance.disk.covers.title")}</span>
            {status.sizeBytes > 0 ? (
              <DeleteButton
                shape="outline"
                label={t("maintenance.disk.covers.clear.action")}
                onClick={() => setConfirmOpen(true)}
                disabled={clearCovers.isPending}
              />
            ) : (
              <LockedAction
                label={t("maintenance.disk.covers.clear.action")}
                hint={t("maintenance.disk.covers.clear.locked")}
              >
                <span aria-hidden="true">
                  <DeleteButton shape="outline" label={t("maintenance.disk.covers.clear.action")} disabled />
                </span>
              </LockedAction>
            )}
          </div>

          <EngineRow
            label={t("maintenance.disk.covers.size.label")}
            description={t("maintenance.disk.covers.size.description")}
            control={
              <div className="flex flex-col items-end">
                <span className={quarantineValue()}>
                  {counting
                    ? t("maintenance.disk.covers.counting")
                    : t("maintenance.disk.covers.size.value", {
                        size: formatBytes(status.sizeBytes),
                        limit: formatCoversLimit(status.maxSizeBytes),
                      })}
                </span>
                {status.trimming ? (
                  <span className={coversBusy()} role="status">
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                    {t("maintenance.disk.covers.size.trimming")}
                  </span>
                ) : null}
              </div>
            }
          />
          <EngineRow
            label={t("maintenance.disk.covers.files.label")}
            description={t("maintenance.disk.covers.files.description")}
            control={
              <span className={quarantineValue()}>
                {counting ? t("maintenance.disk.covers.counting") : formatCount(status.fileCount)}
              </span>
            }
          />

          {form.draft ? (
            <>
              <div role="separator" className={cardDivider()} />
              <EngineRow
                anchor={DISK_ANCHORS.coversLimit}
                label={t("maintenance.disk.covers.limit.label")}
                description={t("maintenance.disk.covers.limit.description")}
                control={
                  <SettingsNumberInput
                    value={form.draft.limitGb}
                    onChange={(v) => form.setField("limitGb", v)}
                    min={mebibytesToGigabytes(status.limit.minSizeMb)}
                    max={mebibytesToGigabytes(status.limit.maxSizeMb)}
                    step={COVERS_LIMIT_STEP_GB}
                    inputMode="decimal"
                    suffix={COVERS_LIMIT_UNIT}
                    ariaLabel={t("maintenance.disk.covers.limit.ariaLabel")}
                  />
                }
              />
              {bytesToRemove > 0 ? (
                <p className={fieldWarning()} role="status">
                  {t("maintenance.disk.covers.limit.warning", { size: formatBytes(bytesToRemove) })}
                </p>
              ) : null}
              <SaveBar
                isDirty={form.isDirty}
                isSaving={form.isSaving}
                onSave={() =>
                  form.save((payload) => updateLimit.mutateAsync({ maxSizeMb: gigabytesToMebibytes(payload.limitGb) }))
                }
                onCancel={form.reset}
              />
            </>
          ) : null}

          <ConfirmationModal
            isOpen={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            onConfirm={() => {
              clearCovers.mutate();
              setConfirmOpen(false);
            }}
            title={t("maintenance.disk.covers.clear.confirmTitle")}
            message={t("maintenance.disk.covers.clear.confirmMessage")}
            confirmText={t("maintenance.disk.covers.clear.confirm")}
            variant="danger"
          />
        </>
      ) : null}
      <div role="separator" className={cardDivider()} />
      <CoverArtWriting />
    </div>
  );
}
