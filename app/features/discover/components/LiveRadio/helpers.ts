import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import type { LiveStationStatus } from "@hooks/ui/player";

import { TAG_LIMIT, TAG_SEPARATOR } from "./constants";
import type { StationMark } from "./types";

export function tagsOf(station: RadioStation): string {
  return station.tags.slice(0, TAG_LIMIT).join(TAG_SEPARATOR);
}

export function markOf(status: LiveStationStatus | null): StationMark | null {
  switch (status) {
    case "connecting":
    case "playing":
      return "live";
    case "failed":
      return "failed";
    case "stopped":
    case null:
      return null;
  }
}
