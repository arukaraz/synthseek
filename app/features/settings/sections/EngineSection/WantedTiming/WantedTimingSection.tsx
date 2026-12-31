"use client";

import { useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";

import { ResetDefaultsButton } from "../../../components/ResetDefaultsButton";
import { SettingsNumberInput } from "../../../components/SettingsNumberInput";
import { cardSectionHeader, fieldHelper } from "../../../styles";
import { WANTED_TIMING_DEFAULTS } from "../defaults";
import { MAX_REFUSED_RETRIES, RELEASE_AGES } from "./constants";
import { sameTiming, settleAges } from "./helpers";
import { IntervalInput } from "./IntervalInput";
import { RetryRows } from "./RetryRows";
import { timingFollows, timingGroups, timingHeader, timingSection, timingUnitText, timingValue } from "./styles";
import { TimingGroup } from "./TimingGroup";
import { TimingRow } from "./TimingRow";
import type { WantedTimingSectionProps } from "./types";
import { useIntervalHint } from "./useIntervalHint";

export function WantedTimingSection({ timing, onChange, disabled, isSaving }: WantedTimingSectionProps) {
  const { t } = useTranslation("settings");
  const hintFor = useIntervalHint();
  const { notFound, download, refused } = timing;
  const notFoundTitle = t("wanted.timing.notFound.title");
  const downloadTitle = t("wanted.timing.download.title");
  const refusedTitle = t("wanted.timing.refused.title");
  const refusedThenLabel = t(refused.steps.length > 0 ? "wanted.timing.thenEvery" : "wanted.timing.every");

  return (
    <section
      className={timingSection()}
      data-anchor-target="engine.wanted.timing"
      aria-label={t("wanted.timing.title")}
    >
      <div className={timingHeader()}>
        <h3 className={cardSectionHeader()}>{t("wanted.timing.title")}</h3>
        <ResetDefaultsButton
          onReset={() => onChange(structuredClone(WANTED_TIMING_DEFAULTS))}
          disabled={disabled || isSaving || sameTiming(timing, WANTED_TIMING_DEFAULTS)}
        />
      </div>
      <Notice variant="warning" title={t("wanted.timing.warningTitle")}>
        {t("wanted.timing.warningText")}
      </Notice>

      <div className={timingGroups({ off: disabled })}>
        <TimingGroup title={notFoundTitle} description={t("wanted.timing.notFound.description")}>
          {RELEASE_AGES.map((age) => {
            const label = t(`wanted.timing.age.${age}`);
            return (
              <TimingRow
                key={age}
                label={label}
                hint={hintFor(notFound[age], WANTED_TIMING_DEFAULTS.notFound[age])}
                control={
                  <IntervalInput
                    value={notFound[age]}
                    label={`${notFoundTitle}, ${label}`}
                    disabled={disabled}
                    onChange={(next) => onChange({ ...timing, notFound: { ...notFound, [age]: next } })}
                    onSettled={(next) =>
                      onChange({ ...timing, notFound: settleAges({ ...notFound, [age]: next }, age) })
                    }
                  />
                }
              />
            );
          })}
        </TimingGroup>

        <TimingGroup title={downloadTitle} description={t("wanted.timing.download.description")}>
          <RetryRows
            steps={download}
            defaults={WANTED_TIMING_DEFAULTS.download}
            group={downloadTitle}
            disabled={disabled}
            onChange={(next) => onChange({ ...timing, download: next })}
          />
          <TimingRow
            label={t(download.length > 0 ? "wanted.timing.then" : "wanted.timing.always")}
            control={<span className={timingFollows()}>{t("wanted.timing.sameAsNotFound")}</span>}
          />
        </TimingGroup>

        <TimingGroup title={refusedTitle} description={t("wanted.timing.refused.description")}>
          <RetryRows
            steps={refused.steps}
            defaults={WANTED_TIMING_DEFAULTS.refused.steps}
            group={refusedTitle}
            disabled={disabled}
            onChange={(steps) =>
              onChange({
                ...timing,
                refused: { ...refused, steps, stopAfter: Math.max(refused.stopAfter, steps.length) },
              })
            }
          />
          <TimingRow
            label={refusedThenLabel}
            hint={hintFor(refused.then, WANTED_TIMING_DEFAULTS.refused.then)}
            control={
              <IntervalInput
                value={refused.then}
                label={`${refusedTitle}, ${refusedThenLabel}`}
                disabled={disabled}
                onChange={(then) => onChange({ ...timing, refused: { ...refused, then } })}
              />
            }
          />
          <TimingRow
            label={t("wanted.timing.stopAfter")}
            hint={
              refused.stopAfter === WANTED_TIMING_DEFAULTS.refused.stopAfter
                ? null
                : t("wanted.timing.default", { value: WANTED_TIMING_DEFAULTS.refused.stopAfter })
            }
            control={
              <>
                <SettingsNumberInput
                  value={refused.stopAfter}
                  onChange={(stopAfter) => onChange({ ...timing, refused: { ...refused, stopAfter } })}
                  min={Math.max(1, refused.steps.length)}
                  max={MAX_REFUSED_RETRIES}
                  ariaLabel={`${refusedTitle}, ${t("wanted.timing.stopAfter")}`}
                  disabled={disabled}
                  className={timingValue()}
                />
                <span className={timingUnitText()}>{t("wanted.timing.retries", { count: refused.stopAfter })}</span>
              </>
            }
          />
        </TimingGroup>
      </div>

      <p className={fieldHelper()}>{t("wanted.timing.footer")}</p>
    </section>
  );
}
