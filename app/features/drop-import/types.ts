import type { inferRouterOutputs } from "@trpc/server";

import type { AppRouter } from "@api/__generated__/types";
import type { DropImportRejectedEntry, DropImportUploadResult } from "@hooks/api";
import type { LibraryPlaylistItem } from "@hooks/api/queries/library/types";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type DropImportBatchWithFiles = RouterOutputs["import"]["getBatch"];
export type DropImportFile = DropImportBatchWithFiles["files"][number];
export type DropImportCollision = NonNullable<DropImportFile["collision"]>;
export type CollisionQuality = NonNullable<DropImportCollision["existing"]>;

export type DropImportStep = "upload" | "check" | "done";

export type PlaylistTarget = { kind: "existing"; id: string; name: string } | { kind: "new" };

export interface PlacedPlaylist {
  id: string;
  name: string;
  count: number;
  created: boolean;
  trackIds: readonly string[];
}

export interface PlaylistHandoff {
  target: PlaylistTarget | null;
  setTarget: (target: PlaylistTarget) => void;
  newName: string | null;
  setNewName: (name: string) => void;
  includeHeld: boolean;
  setIncludeHeld: (include: boolean) => void;
  placed: PlacedPlaylist | null;
  remainingOf: (trackIds: readonly string[]) => string[];
  submit: (trackIds: readonly string[], name: string) => void;
  canSubmit: (name: string) => boolean;
  reset: () => void;
  isPending: boolean;
}

export interface DropImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialBatchId?: string | null;
}

export interface UploadPanelProps {
  onResult: (result: DropImportUploadResult) => void;
}

export interface RejectedFilesListProps {
  entries: DropImportRejectedEntry[];
}

export interface CheckStepProps {
  batch: DropImportBatchWithFiles;
  rejected: DropImportRejectedEntry[];
}

export interface CheckFooterProps {
  batch: DropImportBatchWithFiles;
  onClose: () => void;
  onSkip: () => void;
}

export interface NeedsHelpRowProps {
  file: DropImportFile;
  divided: boolean;
}

export interface CopyChoiceProps {
  file: DropImportFile;
  collision: DropImportCollision;
}

export interface CopyOption {
  choice: "existing" | "mine";
  label: string;
  quality: string;
}

export interface FileStatusRowProps {
  file: DropImportFile;
}

export interface DoneStepProps {
  batch: DropImportBatchWithFiles;
  handoff: PlaylistHandoff;
  onBackToCheck: () => void;
  onClose: () => void;
  onRestart: () => void;
}

export interface CoverMosaicProps {
  covers: readonly string[];
}

export interface PlaylistPickerProps {
  playlists: readonly LibraryPlaylistItem[];
  target: PlaylistTarget | null;
  onTargetChange: (target: PlaylistTarget) => void;
  newName: string;
  onNewNameChange: (name: string) => void;
  heldCount: number;
  includeHeld: boolean;
  onIncludeHeldChange: (include: boolean) => void;
}

export interface PlacedNoticeProps {
  placed: PlacedPlaylist;
  onOpen: () => void;
}
