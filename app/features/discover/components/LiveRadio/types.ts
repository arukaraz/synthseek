import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import type { LiveStationStatus } from "@hooks/ui/player";

export type StationMark = "live" | "failed";

export interface StationTileProps {
  station: RadioStation;
  status: LiveStationStatus | null;
  onToggle: () => void;
}
