import type { RequestStatus } from "@api/__generated__/types";
import { isProcessingStatus } from "@utils/status-helpers";

import type { StatusDotTone } from "./types";

export function statusDotTone(status: RequestStatus): StatusDotTone {
  if (status === "complete" || status === "partially_complete") return "complete";
  if (status === "failed" || status === "cancelled") return "failed";
  return isProcessingStatus(status) ? "active" : "idle";
}
