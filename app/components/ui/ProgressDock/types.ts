import type { DockItem, DockItemState, DockJob, DockJobKind, DockJobStatus } from "@hooks/api/subscriptions";

export interface DockCounts {
  done: number;
  skipped: number;
  waiting: number;
  ready: number;
  failed: number;
  total: number;
}

export interface DockSubtitle {
  accent: string;
  accentTone: "sync" | "error";
  rest: string;
}

export type DockPresentation =
  | { indicator: "ring"; ratio: number; percent: number }
  | { indicator: "spinner" }
  | { indicator: "status-icon"; status: DockJobStatus };

export interface DockControls {
  toggle: boolean;
  close: boolean;
  open: boolean;
}

export type DockSummary = "counts" | "request" | "playlist" | "files";

export interface DockCardSummary {
  subtitle: DockSubtitle;
  wrapSubtitle: boolean;
  mobileMeta: string;
  progress: number | null;
  target: string | null;
}

export interface DockCardModel extends DockCardSummary {
  counts: DockCounts;
  presentation: DockPresentation;
  controls: DockControls;
  title: string;
}

export interface ProgressDockCardProps {
  job: DockJob;
  counts: DockCounts;
  presentation: DockPresentation;
  controls: DockControls;
  title: string;
  subtitle: DockSubtitle;
  wrapSubtitle: boolean;
  mobileMeta: string;
  progress: number | null;
  target: string | null;
  minimized: boolean;
  reduced: boolean;
  onToggleMinimize: () => void;
  onDismiss: () => void;
  onOpen: () => void;
}

export interface DockRingProps {
  ratio: number;
  percent: number;
  status: DockJobStatus;
}

export interface DockItemRowProps {
  item: DockItem;
  reduced: boolean;
  label: string;
  reasonLabel: string;
  skippedLabel: string;
}

export type { DockItem, DockItemState, DockJob, DockJobKind, DockJobStatus };
