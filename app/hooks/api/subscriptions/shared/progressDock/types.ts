import type { CodedError } from "@modules/errors";

export type DockItemState = "pending" | "importing" | "done" | "failed" | "skipped" | "waiting" | "ready";

export type DockJobKind =
  | "playlist-sync"
  | "library-import"
  | "link-import"
  | "file-import"
  | "drop-import"
  | "request"
  | "review-approve";

export type DockJobStatus = "running" | "complete" | "partial" | "failed";

export type LibraryImportFailureReason =
  | "notInLibrary"
  | "noMatchableTracks"
  | "sourceHasNoTracks"
  | "quotaExceeded"
  | "importError"
  | "contentsWithheld";

export interface DockItemTracks {
  processed: number;
  total: number;
}

export interface DockItemResult {
  externalId: string;
  queued: number;
  ready: number;
  notFound: number;
}

export interface DockItemDetail {
  tracks?: DockItemTracks;
  result?: DockItemResult;
}

export interface DockItem extends DockItemDetail {
  key: string;
  name: string;
  state: DockItemState;
  reason?: LibraryImportFailureReason;
}

export interface PlaylistSyncSeedItem {
  id: string;
  name: string;
  state?: DockItemState;
}

export interface InFlightRequest {
  playlistId: string;
  name: string;
  totalTracks: number;
}

export interface RequestDockSnapshot {
  running: ReadonlyArray<string>;
  settled: ReadonlyArray<string>;
}

export interface DockJob {
  id: string;
  kind: DockJobKind;
  provider?: string;
  requestId?: string;
  items: DockItem[];
  status: DockJobStatus;
  failure?: CodedError | null;
  updatedAt: number;
}
