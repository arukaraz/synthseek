"use client";

import { timingGroup, timingGroupDescription, timingGroupText, timingGroupTitle, timingRows } from "./styles";
import type { TimingGroupProps } from "./types";

export function TimingGroup({ title, description, children }: TimingGroupProps) {
  return (
    <div className={timingGroup()} role="group" aria-label={title}>
      <div className={timingGroupText()}>
        <h4 className={timingGroupTitle()}>{title}</h4>
        <p className={timingGroupDescription()}>{description}</p>
      </div>
      <div className={timingRows()}>{children}</div>
    </div>
  );
}
