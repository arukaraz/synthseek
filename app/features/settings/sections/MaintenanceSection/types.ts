import type { ReactNode } from "react";

import type { EngineImportSettings, MaintenanceCounts, SystemProblem } from "../../types";

import type { inferRouterOutputs } from "@trpc/server";

import type { AppRouter } from "@api/__generated__/types";
import type { ComparedCopy, CopyComparison } from "@hooks/ui/copyComparison";

export type MaintenanceSurfaceKey = keyof MaintenanceCounts;

export type DownloadedAlbum = inferRouterOutputs<AppRouter>["settings"]["stagedReleases"]["list"][number];

export type DownloadedAlbumFilter = "all" | DownloadedAlbum["source"];

export type ArtistPair = inferRouterOutputs<AppRouter>["library"]["scan"]["artistPairs"]["list"]["pairs"][number];

export type PairedArtist = ArtistPair["first"];

export interface ArtistPairPanelProps {
  artist: PairedArtist;
  label: string;
  keepHint: string;
  busy: boolean;
  onOpen: () => void;
  onKeep: () => void;
}

export interface PairSide {
  artist: PairedArtist;
  other: PairedArtist;
  current: 0 | 1;
}

export interface ArtistPairReviewProps {
  pair: ArtistPair;
  onSkip: () => void;
}

export type SystemProblemCopyParams = Partial<
  Record<"path" | "puid" | "pgid" | "name" | "label" | "date" | "code" | "free", string>
>;

export interface SystemProblemRowProps {
  problem: SystemProblem;
}

export interface MaintenanceHeadingProps {
  surface: MaintenanceSurfaceKey;
  descriptionAsTooltip?: boolean;
}

export interface MaintenancePageProps extends MaintenanceHeadingProps {
  children: ReactNode;
}
export type QuarantineGroup = inferRouterOutputs<AppRouter>["settings"]["quarantine"]["list"][number];

export interface QuarantineGroupRowProps {
  group: QuarantineGroup;
  removing: boolean;
  onRemove: (group: QuarantineGroup) => void;
}

export interface QuarantineSourceTrust {
  bannedUsersCount: number;
  banAfterFailedAttempts: number;
}

export interface QuarantineCardProps {
  initial: EngineImportSettings;
  sourceTrust: QuarantineSourceTrust;
}

export interface RecycleBinListProps {
  entryCount: number;
}

export interface DuplicatesContentProps {
  enabled: boolean;
  reclaiming: boolean;
}

export type DuplicateGroup = inferRouterOutputs<AppRouter>["library"]["scan"]["duplicateGroups"]["groups"][number];

export type DuplicateCopy = DuplicateGroup["copies"][number];

export interface DuplicateComparatorProps {
  group: DuplicateGroup;
  busy: boolean;
  onKeep: (copy: DuplicateCopy) => void;
  onNoneFits: () => void;
}

export interface CopyPlace {
  label: string;
  folder: string;
}

export interface CopyLaneProps {
  copy: DuplicateCopy;
  index: number;
  comparison: CopyComparison;
  compared: ComparedCopy;
  isReference: boolean;
  showPath: boolean;
  busy: boolean;
  onKeep: () => void;
}

export interface RejectCopiesDialogProps {
  group: DuplicateGroup | null;
  pending: boolean;
  onCancel: () => void;
  onConfirm: (searchAgain: boolean) => void;
}

export interface ComparatorTransportProps {
  comparison: CopyComparison;
}

export type DiskUsage = inferRouterOutputs<AppRouter>["settings"]["disk"]["usage"];

export type DiskUseRowKey =
  | "covers"
  | "recycleBin"
  | "heldForReview"
  | "database"
  | "unfinishedUploads"
  | "leftovers"
  | "downloadedAlbums";

export type DiskUseState = "measured" | "unread" | "unchecked" | "counting";

export type DiskUseDetail =
  | { kind: "limit"; maxSizeBytes: number }
  | { kind: "overLimit"; maxSizeBytes: number }
  | { kind: "files" | "batches" | "albums"; count: number };

export type DiskUseTarget = { kind: "jump"; anchor: string } | { kind: "link"; href: string };

export interface DiskUseRowModel {
  key: DiskUseRowKey;
  state: DiskUseState;
  sizeBytes: number;
  detail: DiskUseDetail | null;
  target: DiskUseTarget;
}

export interface DiskUseGroups {
  data: DiskUseRowModel[];
  downloads: DiskUseRowModel[];
}

export interface DiskUseRowProps {
  row: DiskUseRowModel;
  scaleBytes: number;
}

export interface DiskUseGroupProps {
  group: keyof DiskUseGroups;
  rows: DiskUseRowModel[];
  scaleBytes: number;
}

export interface CoversLimitDraft {
  limitGb: number;
}

export interface DatabaseCopiesDraft {
  keep: number;
}

export type DiskLeftovers = inferRouterOutputs<AppRouter>["settings"]["disk"]["leftovers"];

export type DiskLeftoverFile = DiskLeftovers["files"][number];

export interface DiskFigureProps {
  value: string;
  unit?: string;
  detail?: string;
}

export interface LeftoverParts {
  name: string;
  folder: string;
}

export interface LeftoversListProps {
  open: boolean;
}
