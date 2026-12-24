"use client";

import { visibilityGrid, visibilityHint, visibilityOption, visibilityTitle } from "./styles";
import type { ChoiceGridProps } from "./types";

export function ChoiceGrid<TValue extends string>({
  options,
  value,
  disabled = false,
  locked = false,
  onChange,
}: ChoiceGridProps<TValue>) {
  return (
    <div className={visibilityGrid()}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={visibilityOption({ active: value === option.value })}
          aria-pressed={value === option.value}
          disabled={disabled || (locked && value !== option.value)}
          onClick={() => {
            if (value !== option.value) onChange?.(option.value);
          }}
        >
          <span className={visibilityTitle()}>{option.title}</span>
          <span className={visibilityHint()}>{option.hint}</span>
        </button>
      ))}
    </div>
  );
}
