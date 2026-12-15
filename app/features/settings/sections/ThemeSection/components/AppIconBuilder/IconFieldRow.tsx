"use client";

import { formatIconNumber, paintOf, pickedIconColor, SWITCH_OFF, SWITCH_ON } from "@theme/app-icon";
import type { ChangeEvent } from "react";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { SegmentedControl } from "@components/ui/SegmentedControl";
import { Switch } from "@components/ui/Switch";
import { cn } from "@utils/cn";

import { copyOf, percentOf } from "../VisualMode/helpers";
import { ResetControl } from "../VisualMode/ResetControl";
import {
  colorRow,
  meta,
  metaHint,
  metaName,
  rangeInput,
  rangeMeta,
  rangeRow,
  rangeValue,
  swatch,
  swatchFill,
  swatchInput,
  valueText,
} from "../VisualMode/styles";
import type { TokenCopy } from "../VisualMode/types";
import { DEGREE_SIGN } from "./constants";
import { fieldCopyOf, optionLabelOf } from "./helpers";
import { choiceCell, fieldRow, switchCell } from "./styles";
import type { FieldCopy, IconFieldRowProps } from "./types";

export function IconFieldRow({ field, declared, config, off, changed, unsaved, onWrite, onReset }: IconFieldRowProps) {
  const { t } = useTranslation("themeEditor");
  const { t: tTheme } = useTranslation("theme");
  const nameId = useId();
  const fields: Record<string, FieldCopy> = t("appIcon.fields", { returnObjects: true });
  const tokens: Record<string, TokenCopy> = tTheme("tokens", { returnObjects: true });
  const options: Record<string, Record<string, string>> = t("appIcon.options", { returnObjects: true });
  const { label, hint } = fieldCopyOf(fields, field.name);
  const baseLabel = field.kind === "color" && field.follows !== undefined ? copyOf(tokens, field.follows).label : null;
  const resetTitle = baseLabel !== null ? t("visual.followAgain", { base: baseLabel }) : t("appIcon.backToDefault");
  const hintText =
    baseLabel === null
      ? hint
      : declared === undefined
        ? t("visual.follows", { base: baseLabel })
        : t("visual.setByHand", { hint });
  const reset = (
    <ResetControl
      name={field.name}
      label={baseLabel !== null ? resetTitle : t("visual.reset", { token: label })}
      resetTitle={resetTitle}
      changed={changed}
      unsaved={unsaved}
      onReset={onReset}
    />
  );
  const metaBlock = (
    <div className={cn(meta(), field.kind !== "color" && rangeMeta())}>
      <span id={nameId} className={metaName()}>
        {label}
      </span>
      <span className={metaHint()} title={hintText}>
        {hintText}
      </span>
    </div>
  );

  if (field.kind === "color") {
    const paint = paintOf(config, field.name);
    return (
      <div className={cn(colorRow(), fieldRow({ off }))} data-icon-field={field.name}>
        <label className={swatch()} title={field.name}>
          <span className={swatchFill()} style={{ background: paint.hex }} />
          <input
            type="color"
            className={swatchInput()}
            value={paint.hex}
            aria-labelledby={nameId}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              onWrite(field.name, pickedIconColor(event.target.value, paint.alpha))
            }
          />
        </label>
        {metaBlock}
        <code className={valueText()}>
          {paint.hex}
          {paint.alpha < 1 ? ` ${t("visual.opacity", { percent: percentOf(paint.alpha) })}` : ""}
        </code>
        <span />
        {reset}
      </div>
    );
  }

  const rowClass = cn(rangeRow(), fieldRow({ off }));

  if (field.kind === "number") {
    const value = typeof config[field.name] === "number" ? Number(config[field.name]) : field.default;
    const shown = `${formatIconNumber(value, "")}${field.unit === "deg" ? DEGREE_SIGN : field.unit}`;
    return (
      <div className={rowClass} data-icon-field={field.name}>
        {metaBlock}
        <input
          type="range"
          className={rangeInput()}
          min={field.min}
          max={field.max}
          step={field.step}
          value={value}
          aria-labelledby={nameId}
          aria-valuetext={shown}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onWrite(field.name, formatIconNumber(Number(event.target.value), field.unit))
          }
        />
        <span className={rangeValue()}>{shown}</span>
        {reset}
      </div>
    );
  }

  if (field.kind === "choice") {
    const current = typeof config[field.name] === "string" ? String(config[field.name]) : field.default;
    return (
      <div className={rowClass} data-icon-field={field.name}>
        {metaBlock}
        <div className={choiceCell()}>
          <SegmentedControl
            value={current}
            ariaLabel={label}
            options={field.options.map((option) => ({
              value: option,
              label: optionLabelOf(options, field.name, option),
            }))}
            onChange={(next) => onWrite(field.name, next)}
          />
        </div>
        {reset}
      </div>
    );
  }

  return (
    <div className={rowClass} data-icon-field={field.name}>
      {metaBlock}
      <div className={switchCell()}>
        <Switch
          checked={config[field.name] === true}
          aria-labelledby={nameId}
          onCheckedChange={(checked) => onWrite(field.name, checked ? SWITCH_ON : SWITCH_OFF)}
        />
      </div>
      {reset}
    </div>
  );
}
