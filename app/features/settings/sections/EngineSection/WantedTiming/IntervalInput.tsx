"use client";

import { useTranslation } from "react-i18next";

import { SelectMenu } from "@components/ui/SelectMenu";

import { SettingsNumberInput } from "../../../components/SettingsNumberInput";
import { MAX_INTERVAL, RETRY_UNITS } from "./constants";
import { timingUnit, timingValue } from "./styles";
import type { IntervalInputProps } from "./types";

export function IntervalInput({ value, onChange, onSettled = onChange, label, disabled }: IntervalInputProps) {
  const { t } = useTranslation("settings");

  return (
    <>
      <div className={timingValue()}>
        <SettingsNumberInput
          value={value.value}
          onChange={(next) => onChange({ value: next, unit: value.unit })}
          onSettled={(next) => onSettled({ value: next, unit: value.unit })}
          min={1}
          max={MAX_INTERVAL[value.unit]}
          ariaLabel={label}
          disabled={disabled}
          className="w-full"
        />
      </div>
      <div className={timingUnit()}>
        <SelectMenu
          value={value.unit}
          options={RETRY_UNITS.map((unit) => ({
            value: unit,
            label: t(`wanted.timing.unit.${unit}`, { count: value.value }),
          }))}
          onChange={(unit) => onSettled({ value: Math.min(value.value, MAX_INTERVAL[unit]), unit })}
          ariaLabel={t("wanted.timing.unitFor", { label })}
          disabled={disabled}
        />
      </div>
    </>
  );
}
