"use client";

import { useTranslation } from "react-i18next";

import { SegmentedControl } from "@components/ui/SegmentedControl";
import { useUpdateLogLevel } from "@hooks/api/mutations/settings/useUpdateLogLevel";
import { useSettings } from "@hooks/api/queries/useSettings";

import { EngineRow } from "../../components/EngineRow";
import { LOG_ANCHORS } from "./constants";
import type { LogLevelSetting } from "./types";

export function LogLevelRow() {
  const { t } = useTranslation("settings");
  const { data, isLoading } = useSettings();
  const updateLogLevel = useUpdateLogLevel();
  const current = data?.system.logLevel;

  const options: ReadonlyArray<{ value: LogLevelSetting; label: string }> = [
    { value: "DEBUG", label: t("logs.configuration.level.options.debug") },
    { value: "INFO", label: t("logs.configuration.level.options.info") },
    { value: "WARN", label: t("logs.configuration.level.options.warn") },
    { value: "ERROR", label: t("logs.configuration.level.options.error") },
  ];

  return (
    <EngineRow
      anchor={LOG_ANCHORS.level}
      label={t("logs.configuration.level.label")}
      description={t("logs.configuration.level.description")}
      control={
        isLoading || !current ? (
          <span className="text-fg/60 text-sm">{t("logs.configuration.level.loading")}</span>
        ) : (
          <SegmentedControl<LogLevelSetting>
            value={current}
            options={options}
            onChange={(level) => updateLogLevel.mutate({ level })}
            disabled={updateLogLevel.isPending}
            ariaLabel={t("logs.configuration.level.ariaLabel")}
          />
        )
      }
    />
  );
}
