import type { MusicTrack } from "@api/__generated__/types";

export interface CatalogTrackPickerProps {
  initialQuery: string;
  busy?: boolean;
  onPick: (track: MusicTrack) => void;
  onClose: () => void;
}
