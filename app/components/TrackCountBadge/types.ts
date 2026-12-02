import type { RequestStatus } from "@api/__generated__/types";

export type StatusDotTone = "complete" | "failed" | "active" | "idle";

export interface StatusDotProps {
  status: RequestStatus;
}

export interface TrackCountBadgeProps {
  status: RequestStatus;
  have: number;
  total: number;
}
