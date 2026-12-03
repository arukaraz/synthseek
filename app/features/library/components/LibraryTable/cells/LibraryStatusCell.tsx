"use client";

import { TrackStatusIndicator } from "@components/TrackStatusIndicator";
import { formatRelativeTime } from "@utils/formatters";

import { durationText } from "../styles";
import type { LibraryStatusCellProps } from "./types";

export function LibraryStatusCell({ status, createdAt }: LibraryStatusCellProps) {
  return (
    <TrackStatusIndicator
      status={status}
      detail={<span className={durationText()}>{formatRelativeTime(new Date(createdAt))}</span>}
    />
  );
}
