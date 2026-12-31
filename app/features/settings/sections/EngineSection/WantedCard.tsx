"use client";

import { useTranslation } from "react-i18next";

import { Switch } from "@components/ui/Switch";

import { useUpdateEngineWanted } from "@hooks/api/mutations/settings/useUpdateEngine";

import { EngineRow } from "../../components/EngineRow";
import { ResetDefaultsButton } from "../../components/ResetDefaultsButton";
import { SaveBar } from "../../components/SaveBar";
import { SettingsCard } from "../../components/SettingsCard";
import { SettingsNumberInput } from "../../components/SettingsNumberInput";
import { useSettingsForm } from "../../hooks/useSettingsForm";
import { cardDivider } from "../../styles";
import { ENGINE_DEFAULTS } from "./defaults";
import type { WantedCardProps } from "./types";
import { WantedTimingSection } from "./WantedTiming";

export function WantedCard({ initial }: WantedCardProps) {
  const { t } = useTranslation("settings");
  const update = useUpdateEngineWanted();
  const { draft, setField, setAll, save, reset, isDirty, isSaving } = useSettingsForm(initial);

  if (!draft) return null;

  return (
    <SettingsCard
      title={t("wanted.title")}
      anchor="wanted"
      description={t("wanted.description")}
      className="lg:col-span-2"
      trailing={
        <ResetDefaultsButton onReset={() => setAll(structuredClone(ENGINE_DEFAULTS.wanted))} disabled={isSaving} />
      }
    >
      <EngineRow
        anchor="engine.wanted.enabled"
        label={t("wanted.enabled.label")}
        description={t("wanted.enabled.description")}
        control={
          <Switch
            checked={draft.enabled}
            onCheckedChange={(v) => setField("enabled", v)}
            aria-label={t("wanted.enabled.label")}
          />
        }
      />
      <EngineRow
        anchor="engine.wanted.perRunCap"
        label={t("wanted.perRunCap.label")}
        description={t("wanted.perRunCap.description")}
        control={
          <SettingsNumberInput
            value={draft.perRunCap}
            onChange={(v) => setField("perRunCap", v)}
            min={1}
            max={50}
            ariaLabel={t("wanted.perRunCap.ariaLabel")}
          />
        }
      />
      <EngineRow
        anchor="engine.wanted.maxAttempts"
        label={t("wanted.maxAttempts.label")}
        description={t("wanted.maxAttempts.description")}
        control={
          <SettingsNumberInput
            value={draft.maxAttempts}
            onChange={(v) => setField("maxAttempts", v)}
            min={1}
            max={20}
            ariaLabel={t("wanted.maxAttempts.ariaLabel")}
          />
        }
      />
      <div className={cardDivider()} />
      <WantedTimingSection
        timing={draft.timing}
        onChange={(timing) => setField("timing", timing)}
        disabled={!draft.enabled}
        isSaving={isSaving}
      />
      <SaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={() => save((payload) => update.mutateAsync(payload))}
        onCancel={reset}
      />
    </SettingsCard>
  );
}
