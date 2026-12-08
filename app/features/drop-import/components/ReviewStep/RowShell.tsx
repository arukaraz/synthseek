"use client";

import { cn } from "@utils/cn";

import { pickerRow } from "../../styles";
import { ARROW_STEPS, ROW_SELECT_KEYS } from "./constants";
import { reviewRow } from "./styles";
import type { RowShellProps } from "./types";

export function RowShell({ rowKey, selected, dimmed, onSelect, onStep, children }: RowShellProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={0}
      data-row={rowKey}
      className={cn(pickerRow({ checked: selected }), reviewRow({ dimmed }))}
      onClick={onSelect}
      onKeyDown={(event) => {
        const direction = ARROW_STEPS[event.key];
        if (direction !== undefined) {
          event.preventDefault();
          onStep(direction);
          return;
        }
        if (event.target === event.currentTarget && ROW_SELECT_KEYS.has(event.key)) {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      {children}
    </div>
  );
}
