import type {
  ActiveRelease,
  AppRouter,
  FailureReason,
  HeldCopy,
  LinkedTrack,
  RequestFormat,
  RequestListItem,
  TrackRequest,
} from "@api/__generated__/types";
import type { inferRouterOutputs } from "@trpc/server";
import type { ParseKeys } from "i18next";
import type { LucideIcon } from "lucide-react";

import type { useRequestActions } from "../../hooks/useRequestActions";

export type TrackGroup = "done" | "active" | "review" | "failed" | "cancelled";

export interface LinkedHome {
  id: LinkedTrack["home_album"]["id"];
  name: LinkedTrack["home_album"]["name"];
  artist: LinkedTrack["home_album"]["credited_artist"] | null;
  songs: number | null;
}

export interface DetailRows {
  rows: TrackRequest[];
  homes: ReadonlyMap<string, LinkedHome>;
}

export type TrackGroupCounts = Record<TrackGroup, number>;

export interface TrackGroupStyle {
  fill: string;
}

export type TrackSortKey = "number" | "title" | "artist" | "status" | "source" | "completed";

export interface TrackSort {
  key: TrackSortKey;
  direction: "asc" | "desc";
}

export type TrackActionId =
  | "approve"
  | "reject"
  | "reimport"
  | "retry"
  | "requeue"
  | "prioritize"
  | "upgrade"
  | "stopWatch"
  | "resumeWatch"
  | "cancel";

export type TrackActionLock = "adminOnly" | "ownerOrAdmin";

export interface TrackAction {
  id: TrackActionId;
  lock: TrackActionLock | null;
}

export interface TrackActionPermissions {
  canManage: boolean;
  isAdmin: boolean;
}

export type BulkActionId = "retry" | "requeue" | "prioritize" | "upgrade" | "approve" | "reject" | "cancel";

export type TrackActionTone = "default" | "success" | "primary" | "danger";

export interface TrackActionMeta {
  icon: LucideIcon;
  labelKey: ParseKeys<"requests">;
  tone: TrackActionTone;
  bulk: BulkActionId | null;
}

export interface BulkActionMeta {
  icon: LucideIcon;
  labelKey: ParseKeys<"requests">;
}

export type BulkActionCounts = Record<BulkActionId, TrackRequest[]>;

export interface RequestDetailBodyProps {
  request: RequestListItem;
  tracks: TrackRequest[];
  homes: ReadonlyMap<string, LinkedHome>;
  isResolving: boolean;
  hasFailed: boolean;
  onRetryLoad: () => void;
}

export interface RequestDetailSummaryProps {
  request: RequestListItem;
  tracks: TrackRequest[];
  isResolving: boolean;
  filter: ReadonlySet<TrackGroup>;
  onToggleFilter: (group: TrackGroup) => void;
  onClearFilter: () => void;
}

export interface SummaryFilterChipProps {
  group: TrackGroup;
  count: number;
  active: boolean;
  dimmed: boolean;
  onToggle: (group: TrackGroup) => void;
}

export interface TrackSortNoteProps {
  sort: TrackSort;
  isPlaylist: boolean;
  onReset: () => void;
}

export interface TrackSortButtonProps {
  label: string;
  sortKey: TrackSortKey;
  sort: TrackSort | null;
  onSort: (key: TrackSortKey) => void;
}

export interface TrackDetailPanelProps {
  track: TrackRequest;
  showPrivateDetails: boolean;
}

export interface TrackDetailHeadProps {
  track: TrackRequest;
  release: ActiveRelease | null;
  held: HeldCopy | null;
  showRawError: boolean;
}

export interface HeldCopyTextProps {
  wanted: RequestFormat;
  held: HeldCopy;
}

export type TrackFile = NonNullable<inferRouterOutputs<AppRouter>["requests"]["getTrackFile"]>;

export interface TrackFileLabels {
  bitrate: (value: number) => string;
  sampling: (bits: number, khz: number) => string;
}

export interface TrackRetryNoteProps {
  track: TrackRequest;
}

export interface TrackAttemptTimelineProps {
  track: TrackRequest;
}

export type TrackAttempt = inferRouterOutputs<AppRouter>["requests"]["getTrackAttempts"][number];

export type TrackAttemptStep = TrackAttempt["steps"][number];

export type VisibleAttemptStep = TrackAttemptStep & { outcome: Exclude<TrackAttemptStep["outcome"], "skipped"> };

export interface TrackAttemptItemProps {
  attempt: TrackAttempt;
  policy: RetryPolicy;
  trackPaused: boolean;
}

export interface TrackAttemptFutureProps {
  future: AttemptFuture;
}

export type RetryPolicy = inferRouterOutputs<AppRouter>["requests"]["getRetryPolicy"];

export type RetryNote =
  | { kind: "waiting" }
  | { kind: "next"; at: Date; used: number; max: number; orAfterUpdate: boolean }
  | { kind: "due"; used: number; max: number }
  | { kind: "stopped"; max: number }
  | { kind: "notWatched" };

export type AttemptFuture =
  | { kind: "waiting"; source: TrackAttemptStep["source"] | null }
  | { kind: "next"; at: Date; left: number }
  | { kind: "due"; left: number }
  | { kind: "stopped"; max: number };

export type AttemptHead =
  | { kind: "running" }
  | { kind: "paused" }
  | { kind: "complete" }
  | { kind: "review" }
  | { kind: "failed"; reason: FailureReason | null; source: TrackAttemptStep["source"] | null };

export type AttemptBudget = { kind: "counted"; number: number; max: number } | { kind: "free" } | null;

export interface RequestDetailBulkBarProps {
  selected: TrackRequest[];
  permissions: TrackActionPermissions;
  onClear: () => void;
  onBulk: (id: BulkActionId, tracks: TrackRequest[]) => void;
}

export interface RequestDetailHeroMenuProps {
  actions: ReturnType<typeof useRequestActions>;
  typeLabel: string;
  onExportFull: () => void;
  onRejectPending: () => void;
  onRequestMissing: (() => void) | null;
  triggerClassName: string;
}

export type RejectPhase = "idle" | "submitted" | "running";

export interface RejectApprovalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  error: unknown;
  pending: boolean;
  onConfirm: (reason?: string) => void;
}

export interface RequestDetailProps {
  request: RequestListItem | null;
  onBack: () => void;
}

export interface TrackActionsCellProps {
  track: TrackRequest;
  actions: TrackAction[];
  onAction: (id: TrackActionId) => void;
}

export interface TrackTitleCellProps {
  track: TrackRequest;
  home: LinkedHome | null;
  expanded: boolean;
  onToggle: () => void;
}

export interface TrackPriorityCellProps {
  track: TrackRequest;
}

export interface TrackStatusCellProps {
  track: TrackRequest;
}

export interface TrackProvenance {
  source: string;
  ref: string | null;
  license: string | null;
}

export interface TrackSourceCellProps {
  track: TrackRequest;
}

export interface RequestDetailHeroProps {
  request: RequestListItem;
  tracks: TrackRequest[];
  onBack: () => void;
}

export interface JspfExportDialogProps {
  request: RequestListItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface ReleaseProgressCardProps {
  release: ActiveRelease;
}

export interface RequestReleaseProgressProps {
  tracks: TrackRequest[];
}

export interface KeptReleaseNoticeProps {
  request: RequestListItem;
}

export interface ReleaseFigureFormat {
  size: (doneBytes: number, totalBytes: number) => string;
  eta: (minutes: number) => string;
}

export interface RequestDetailTracksProps {
  request: RequestListItem;
  tracks: TrackRequest[];
  homes: ReadonlyMap<string, LinkedHome>;
  visible: TrackRequest[];
  sort: TrackSort | null;
  onSort: (key: TrackSortKey) => void;
  selectedIds: ReadonlySet<string>;
  onSelectionChange: (ids: ReadonlySet<string>) => void;
  expandedId: string | null;
  onToggleExpanded: (id: string) => void;
  permissions: TrackActionPermissions;
  onAction: (id: TrackActionId, track: TrackRequest) => void;
}
