"use client";

import { stepBar, stepItem, stepLabel, stepList } from "./styles";
import type { StepperProps } from "./types";

export function Stepper({ steps, current, ariaLabel }: StepperProps) {
  return (
    <ol aria-label={ariaLabel} className={stepList()}>
      {steps.map((label, index) => (
        <li key={label} aria-current={index === current ? "step" : undefined} className={stepItem()}>
          <span className={stepBar({ reached: index <= current })} />
          <span className={stepLabel({ current: index === current })}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
