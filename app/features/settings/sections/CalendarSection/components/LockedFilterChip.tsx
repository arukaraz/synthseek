"use client";

import { LockedAction } from "@components/ui/LockedAction";

import { filterChip } from "../styles";
import { FilterChipFace } from "./FilterChipFace";
import type { LockedFilterChipProps } from "./types";

export function LockedFilterChip({ label, hint }: LockedFilterChipProps) {
  return (
    <LockedAction label={label} hint={hint}>
      <span className={filterChip({ on: false, locked: true })}>
        <FilterChipFace label={label} state="locked" />
      </span>
    </LockedAction>
  );
}
