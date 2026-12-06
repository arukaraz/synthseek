import type { inferRouterOutputs } from "@trpc/server";
import type { ParseKeys } from "i18next";

import type { AppRouter, DropImportFileStatus } from "@api/__generated__/types";
import type { FilterSortFilterOption } from "@components/ui/FilterSortDropdown";
import type { DropImportRejectedEntry, DropImportUploadOutcome, DropImportUploadProgress } from "@hooks/api";
import type { LibraryPlaylistItem } from "@hooks/api/queries/library/types";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type DropImportBatchWithFiles = RouterOutputs["import"]["getBatch"];
export type DropImportFile = DropImportBatchWithFiles["files"][number];
export type DropImportCollision = NonNullable<DropImportFile["collision"]>;
export type CollisionQuality = NonNullable<DropImportCollision["existing"]>;
export type DropImportIdentityConflict = NonNullable<DropImportFile["identity_conflict"]>;
export type ConflictHintKeys = Record<"known" | "unknown", ParseKeys<"library">>;

export type DropImportStep = "upload" | "check" | "done";

export type ChosenStep = Exclude<DropImportStep, "upload"> | null;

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

export interface DropImportUploader {
  upload: (files: File[]) => Promise<DropImportUploadOutcome>;
  isUploading: boolean;
  progress: DropImportUploadProgress | null;
}

export interface UploadPanelProps {
  uploader: DropImportUploader;
  onResult: (result: DropImportUploadOutcome) => void;
}

export interface UploadProgressView {
  started: boolean;
  ratio: number;
  percent: number;
  sent: string;
  total: string;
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
  onForward: () => void;
}

export interface NeedsHelpRowProps {
  file: DropImportFile;
  divided: boolean;
  expanded: boolean;
  onToggle: () => void;
  searching: boolean;
  onSearchingChange: (searching: boolean) => void;
  picking: boolean;
  onPick: (externalId: string) => void;
}

export type CheckTab = "identified" | "needs";

export interface BatchSegment {
  status: DropImportFileStatus;
  count: number;
}

export interface BatchProgressProps {
  batch: DropImportBatchWithFiles;
}

export type NeedsReason = "unknown" | "conflict" | "copy";

export type NeedsFilter = "all" | NeedsReason;

export type IdentifiedFilter = "all" | DropImportFileStatus;

export interface CheckToolbarProps<F extends string> {
  query: string;
  onQueryChange: (query: string) => void;
  filter: F;
  onFilterChange: (filter: F) => void;
  filterLabel: string;
  options: ReadonlyArray<FilterSortFilterOption<F>>;
}

export interface FileDetailsProps {
  id: string;
  file: DropImportFile;
  hint: string;
}

export interface UseAnywayButtonProps {
  fileId: string;
  conflict: DropImportIdentityConflict;
}

export interface ConflictTableProps {
  conflict: DropImportIdentityConflict;
  caption: string;
}

export interface TagTableProps {
  file: DropImportFile;
  caption: string;
}

export interface CopyTableProps {
  collision: DropImportCollision;
  caption: string;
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
  onBack: () => void;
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
