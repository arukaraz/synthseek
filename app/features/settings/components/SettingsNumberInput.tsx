"use client";

import { useState } from "react";

import { Input } from "@components/ui/Input";
import { useElementWidth } from "@hooks/ui/useElementWidth";
import { cn } from "@utils/cn";
import { numberInputSuffix } from "../styles";
import type { SettingsNumberInputProps, TypedNumber } from "./types";

export function SettingsNumberInput({
  value,
  onChange,
  onSettled,
  min,
  max,
  step,
  inputMode = "numeric",
  suffix,
  disabled,
  className,
  id,
  ariaLabel,
}: SettingsNumberInputProps) {
  const [typed, setTyped] = useState<TypedNumber | null>(null);
  const [measureSuffix, suffixWidth] = useElementWidth<HTMLSpanElement>();
  const shown = typed !== null && Object.is(typed.value, value) ? typed.text : Number.isFinite(value) ? value : "";
  const held = (n: number): number => (inputMode === "decimal" ? n : Math.round(n));
  const clamp = (n: number): number => {
    let clamped = n;
    if (typeof min === "number" && clamped < min) clamped = min;
    if (typeof max === "number" && clamped > max) clamped = max;
    return clamped;
  };

  return (
    <div className={cn("relative inline-flex w-32 items-center", className)}>
      <Input
        id={id}
        type="number"
        inputMode={inputMode}
        value={shown}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => {
          const raw = e.target.valueAsNumber;
          const finite = Number.isFinite(raw);
          const next = finite ? held(raw) : value;
          setTyped({ text: e.target.value, value: next });
          if (finite) onChange(next);
        }}
        onBlur={(e) => {
          setTyped(null);
          const raw = e.target.valueAsNumber;
          if (!Number.isFinite(raw)) {
            if (!Number.isFinite(value) && typeof min === "number") onChange(min);
            else onSettled?.(clamp(value));
            return;
          }
          const settled = clamp(held(raw));
          if (settled !== raw) onChange(settled);
          onSettled?.(settled);
        }}
        className={cn("text-right tabular-nums", suffix ? "pr-8" : undefined)}
        style={suffix && suffixWidth > 0 ? { paddingRight: suffixWidth } : undefined}
      />
      {suffix ? (
        <span ref={measureSuffix} className={numberInputSuffix()}>
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
