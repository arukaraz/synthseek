"use client";

import { workshopEmpty, workshopEmptyIcon, workshopEmptyMark } from "./styles";
import type { WorkshopEmptyProps } from "./types";

export function WorkshopEmpty({ icon: Icon, message }: WorkshopEmptyProps) {
  return (
    <div className={workshopEmpty()}>
      <span className={workshopEmptyMark()}>
        <Icon className={workshopEmptyIcon()} aria-hidden />
      </span>
      <p>{message}</p>
    </div>
  );
}
