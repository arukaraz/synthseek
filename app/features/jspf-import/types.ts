import type { AppRouter, MusicTrack } from "@api/__generated__/types";
import type { inferRouterOutputs } from "@trpc/server";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type ImportPreviewResult = RouterOutputs["portability"]["previewImport"];
export type CommitImportReport = RouterOutputs["portability"]["commitImport"];
export type CollectionCoverage = ImportPreviewResult["collections"][number];
export type TrackCoverage = CollectionCoverage["tracks"][number];

export type ImportStep = "choose" | "check" | "done";

export type ImportFormat = "jspf" | "xspf" | "csv";

export interface PickedTrack {
  collection: number;
  track: number;
  song: MusicTrack;
}

export type TrackStatus = "download" | "held" | "close" | "picked";

export interface ImportCounts {
  downloads: number;
  held: number;
  notFound: number;
}

export interface TrackEntry {
  collection: number;
  index: number;
  track: TrackCoverage;
  picked: MusicTrack | null;
}

export interface JspfImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface SourceStepProps {
  onLoaded: (content: string, format: ImportFormat, filename: string) => void;
}

export interface ImportFlow {
  step: ImportStep;
  jobId: string;
  preview: ImportPreviewResult | undefined;
  isPreviewing: boolean;
  isCommitting: boolean;
  errorMessage: string | null;
  selected: ReadonlySet<string>;
  picks: ReadonlyMap<string, PickedTrack>;
  report: CommitImportReport | null;
  committed: ImportCounts | null;
  toggleTrack: (collection: number, track: number) => void;
  pickTrack: (collection: number, track: number, song: MusicTrack) => void;
  loadPayload: (content: string, format: ImportFormat, filename: string) => void;
  confirm: () => void;
  back: () => void;
  reset: () => void;
}

export interface CheckStepProps {
  flow: ImportFlow;
  onClose: () => void;
}

export interface ReviewPanelProps {
  preview: ImportPreviewResult;
  selected: ReadonlySet<string>;
  picks: ReadonlyMap<string, PickedTrack>;
  onToggleTrack: (collection: number, track: number) => void;
  onPickTrack: (collection: number, track: number, song: MusicTrack) => void;
}

export interface NotFoundRowProps {
  entry: TrackEntry;
  keep: { selected: boolean; onToggle: () => void } | null;
  onPick: (song: MusicTrack) => void;
}

export interface TrackCoverageRowProps {
  entry: TrackEntry;
  selected: boolean;
  onToggle: () => void;
}

export interface DoneRow {
  tone: "download" | "held" | "missing" | "failed";
  count: number;
  text: string;
}

export interface DoneStepProps {
  report: CommitImportReport;
  counts: ImportCounts;
  onClose: () => void;
}
