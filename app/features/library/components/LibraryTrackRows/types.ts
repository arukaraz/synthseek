import type { LibraryTrackPageItem } from "@hooks/api/queries/library/types";

import type { LibrarySelection } from "../../hooks/useLibrarySelection";
import type { LibraryFileActions, LibraryLocalActions } from "../../types";

interface TrackRowActions {
  onPlay: (trackId: string) => void;
  onEnqueue: (trackIds: string[]) => Promise<boolean>;
  onSearchBetterQuality: (trackIds: string[]) => void;
  fileActions: LibraryFileActions;
  localActions: LibraryLocalActions;
}

export interface LibraryTrackRowsProps extends TrackRowActions {
  items: LibraryTrackPageItem[];
  total?: number;
  selection: LibrarySelection;
  selecting: boolean;
  onHold?: (trackId: string) => void;
}

export interface LibraryTrackRowProps extends TrackRowActions {
  item: LibraryTrackPageItem;
  selecting: boolean;
  selected: boolean;
  onToggle: () => void;
  onHold?: () => void;
}
