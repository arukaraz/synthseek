"use client";

import { diskFigure, diskFigureDetail, diskFigureMain, diskUseNumber, diskUseUnit } from "./styles";
import type { DiskFigureProps } from "./types";

export function DiskFigure({ value, unit, detail }: DiskFigureProps) {
  return (
    <div className={diskFigure()}>
      <div className={diskFigureMain()}>
        <span className={diskUseNumber()}>{value}</span>
        {unit ? <span className={diskUseUnit()}>{unit}</span> : null}
      </div>
      {detail ? <span className={diskFigureDetail()}>{detail}</span> : null}
    </div>
  );
}
