import type { ReactNode } from "react";

import type { FailureReason, RequestStatus } from "@api/__generated__/types";

export interface TrackStatusIndicatorProps {
  status: RequestStatus;
  failureReason?: FailureReason | null;
  hideLabel?: boolean;
  detail?: ReactNode;
  note?: ReactNode;
  className?: string;
}

export interface TrackStatusIconProps {
  status: RequestStatus;
}
