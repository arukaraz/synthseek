"use client";

import { DeleteButton } from "@components/ui/DeleteButton";

import { stepControls, stepLabel, stepRemove, stepRow } from "./styles";
import type { StepRowProps } from "./types";

export function StepRow({ label, info, children, onRemove, removeLabel, flush = false }: StepRowProps) {
  return (
    <div className={stepRow({ flush })} role="group" aria-label={label}>
      <span className={stepLabel()}>
        {label}
        {info}
      </span>
      <div className={stepControls()}>{children}</div>
      {onRemove && removeLabel ? (
        <DeleteButton iconOnly animated={false} className={stepRemove()} label={removeLabel} onClick={onRemove} />
      ) : null}
    </div>
  );
}
