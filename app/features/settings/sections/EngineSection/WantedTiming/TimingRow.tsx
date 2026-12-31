"use client";

import { fieldHelper } from "../../../styles";
import { timingRow, timingRowControl, timingRowLabel, timingRowRemove, timingRowText } from "./styles";
import type { TimingRowProps } from "./types";

export function TimingRow({ label, hint, control, remove }: TimingRowProps) {
  return (
    <div className={timingRow()}>
      <div className={timingRowText()}>
        <span className={timingRowLabel()}>{label}</span>
        {hint ? <span className={fieldHelper()}>{hint}</span> : null}
      </div>
      <div className={timingRowControl()}>{control}</div>
      <div className={timingRowRemove({ empty: remove === undefined })}>{remove}</div>
    </div>
  );
}
