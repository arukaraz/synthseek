"use client";

import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmationModal } from "@components/ui/ConfirmationModal";
import { DeleteButton } from "@components/ui/DeleteButton";
import { LockedAction } from "@components/ui/LockedAction";
import { useClearLogs, useUpdateLogMaxSize } from "@hooks/api/mutations/settings/useLogConfiguration";
import { useLogStatus } from "@hooks/api/queries/useLogStatus";
import { useSettings } from "@hooks/api/queries/useSettings";
import { formatBytes, formatDate } from "@utils/formatters";

import { EngineRow } from "../../components/EngineRow";
import { SaveBar } from "../../components/SaveBar";
import { SettingsCard } from "../../components/SettingsCard";
import { SettingsNumberInput } from "../../components/SettingsNumberInput";
import { useSettingsForm } from "../../hooks/useSettingsForm";
import { cardDivider, fieldWarning } from "../../styles";
import { LOG_ANCHORS, LOG_LIMIT_STEP_MB, LOG_LIMIT_UNIT } from "./constants";
import { formatLogLimit, logBytesToDrop } from "./helpers";
import { LogLevelRow } from "./LogLevelRow";
import { configBusy, configStatusLine, configValue } from "./styles";
import type { LogLimitDraft } from "./types";

export function LogsConfigurationCard() {
  const { t } = useTranslation("settings");
  const settings = useSettings();
  const logStatus = useLogStatus();
  const clearLogs = useClearLogs();
  const updateLimit = useUpdateLogMaxSize();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const savedMebibytes = settings.data?.system.logMaxSizeMb;
  const saved = useMemo<LogLimitDraft | undefined>(
    () => (savedMebibytes === undefined ? undefined : { limitMb: savedMebibytes }),
    [savedMebibytes]
  );
  const form = useSettingsForm(saved);

  const status = logStatus.data;
  const bytesToDrop =
    status && form.draft && form.isDirty && !status.trimming
      ? logBytesToDrop(form.draft.limitMb, status.sizeBytes, status.largestSegmentBytes, status.limit.segmentCount)
      : 0;

  const clearAction = status ? (
    status.sizeBytes > 0 ? (
      <DeleteButton
        shape="outline"
        label={t("logs.configuration.clear.action")}
        onClick={() => setConfirmOpen(true)}
        disabled={clearLogs.isPending}
      />
    ) : (
      <LockedAction label={t("logs.configuration.clear.action")} hint={t("logs.configuration.clear.locked")}>
        <span aria-hidden="true">
          <DeleteButton shape="outline" label={t("logs.configuration.clear.action")} disabled />
        </span>
      </LockedAction>
    )
  ) : undefined;

  return (
    <SettingsCard
      title={t("logs.configuration.title")}
      description={t("logs.configuration.description")}
      anchor={LOG_ANCHORS.configuration}
      trailing={clearAction}
    >
      <LogLevelRow />

      {logStatus.isLoading ? (
        <span className={configStatusLine()}>{t("logs.configuration.loading")}</span>
      ) : logStatus.isError ? (
        <span className={configStatusLine({ tone: "error" })}>{t("logs.configuration.loadError")}</span>
      ) : status ? (
        <>
          <EngineRow
            label={t("logs.configuration.size.label")}
            description={t("logs.configuration.size.description")}
            control={
              <div className="flex flex-col items-end">
                <span className={configValue()}>
                  {t("logs.configuration.size.value", {
                    size: formatBytes(status.sizeBytes),
                    limit: formatLogLimit(status.maxSizeBytes),
                  })}
                </span>
                {status.trimming ? (
                  <span className={configBusy()} role="status">
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                    {t("logs.configuration.size.trimming")}
                  </span>
                ) : null}
              </div>
            }
          />
          <EngineRow
            label={t("logs.configuration.oldest.label")}
            description={t("logs.configuration.oldest.description")}
            control={
              <span className={configValue()}>{status.oldestLineAt ? formatDate(status.oldestLineAt) : "-"}</span>
            }
          />
        </>
      ) : null}

      {form.draft ? (
        <>
          <div role="separator" className={cardDivider()} />
          <EngineRow
            anchor={LOG_ANCHORS.limit}
            label={t("logs.configuration.limit.label")}
            description={t("logs.configuration.limit.description")}
            control={
              <SettingsNumberInput
                value={form.draft.limitMb}
                onChange={(v) => form.setField("limitMb", v)}
                min={status?.limit.minSizeMb}
                max={status?.limit.maxSizeMb}
                step={LOG_LIMIT_STEP_MB}
                suffix={LOG_LIMIT_UNIT}
                ariaLabel={t("logs.configuration.limit.ariaLabel")}
              />
            }
          />
          {bytesToDrop > 0 ? (
            <p className={fieldWarning()} role="status">
              {t("logs.configuration.limit.warning", { size: formatBytes(bytesToDrop) })}
            </p>
          ) : null}
          <SaveBar
            isDirty={form.isDirty}
            isSaving={form.isSaving}
            onSave={() => form.save((payload) => updateLimit.mutateAsync({ maxSizeMb: payload.limitMb }))}
            onCancel={form.reset}
          />
        </>
      ) : null}

      <ConfirmationModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          clearLogs.mutate();
          setConfirmOpen(false);
        }}
        title={t("logs.configuration.clear.confirmTitle")}
        message={t("logs.configuration.clear.confirmMessage")}
        confirmText={t("logs.configuration.clear.confirm")}
        variant="danger"
      />
    </SettingsCard>
  );
}
