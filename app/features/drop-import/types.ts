import type { inferRouterOutputs } from "@trpc/server";

import type { AppRouter } from "@api/__generated__/types";
import type { DropImportRejectedEntry, DropImportUploadOutcome, DropImportUploadProgress } from "@hooks/api";
import type { LibraryPlaylistItem } from "@hooks/api/queries/library/types";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type DropImportBatchWithFiles = RouterOutputs["import"]["getBatch"];
export type DropImportFile = DropImportBatchWithFiles["files"][number];
export type DropImportCollision = NonNullable<DropImportFile["collision"]>;
export type CollisionQuality = NonNullable<DropImportCollision["existing"]>;
export type DropImportIdentityConflict = NonNullable<DropImportFile["identity_conflict"]>;
export type DropImportMatch = NonNullable<DropImportFile["match"]>;
export type DropImportOwnTags = NonNullable<DropImportFile["own_tags"]>;
export type DropImportFileFacts = NonNullable<DropImportFile["facts"]>;
export type DropImportDestination = NonNullable<DropImportFile["destination"]>;

export type DropImportStep = "upload" | "check" | "done";

export type ChosenStep = Exclude<DropImportStep, "upload"> | null;

export type ReviewPhase = "reading" | "review" | "adding";

export type FileStanding = "waiting" | "needs" | "ready" | "adding" | "added" | "have" | "out" | "failed";

export type NeedReason = "nomatch" | "title" | "retitle" | "conflict" | "length" | "twin" | "copy" | "misfit";

export type ResultKind = "ready" | "added" | "have" | "out" | "failed";

export type LeftOutReason = "copy" | "you";

export interface ReviewCounts {
  waiting: number;
  needs: number;
  ready: number;
  adding: number;
  added: number;
  have: number;
  out: number;
  failed: number;
  identified: number;
  total: number;
}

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
  upload: (files: File[], batchId?: string | null) => Promise<DropImportUploadOutcome>;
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

export interface DoneStepProps {
  batch: DropImportBatchWithFiles;
  handoff: PlaylistHandoff;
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
