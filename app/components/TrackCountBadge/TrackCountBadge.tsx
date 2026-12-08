"use client";

import { trackCountText } from "./helpers";
import { StatusDot } from "./StatusDot";
import { countBadge } from "./styles";
import type { TrackCountBadgeProps } from "./types";

export function TrackCountBadge({ status, have, total }: TrackCountBadgeProps) {
  return (
    <span className={countBadge()} data-cy="track-count-badge">
      <StatusDot status={status} />
      {trackCountText(have, total)}
    </span>
  );
}
