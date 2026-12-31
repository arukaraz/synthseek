"use client";

import { Plus, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { IconButton } from "@components/ui/IconButton";

import { FIRST_ADDED_RETRY, MAX_RETRY_ROWS } from "./constants";
import { IntervalInput } from "./IntervalInput";
import { timingAdd } from "./styles";
import { TimingRow } from "./TimingRow";
import type { RetryRowsProps } from "./types";
import { useIntervalHint } from "./useIntervalHint";

export function RetryRows({ steps, defaults, group, onChange, disabled }: RetryRowsProps) {
  const { t } = useTranslation("settings");
  const hintFor = useIntervalHint();

  return (
    <>
      {steps.map((step, index) => {
        const label = t("wanted.timing.retry", { number: index + 1 });
        return (
          <TimingRow
            key={index}
            label={label}
            hint={hintFor(step, defaults[index])}
            control={
              <IntervalInput
                value={step}
                label={`${group}, ${label}`}
                disabled={disabled}
                onChange={(next) => onChange(steps.map((current, position) => (position === index ? next : current)))}
              />
            }
            remove={
              <IconButton
                icon={X}
                size="lg"
                variant="ghost"
                animated={false}
                disabled={disabled}
                aria-label={`${group}, ${t("wanted.timing.remove", { number: index + 1 })}`}
                onClick={() => onChange(steps.filter((_, position) => position !== index))}
              />
            }
          />
        );
      })}
      {steps.length < MAX_RETRY_ROWS ? (
        <Button
          variant="ghost"
          size="sm"
          disabled={disabled}
          className={timingAdd()}
          onClick={() => onChange([...steps, { ...(steps.at(-1) ?? FIRST_ADDED_RETRY) }])}
        >
          <Plus aria-hidden />
          {t("wanted.timing.add")}
        </Button>
      ) : null}
    </>
  );
}
