import type {
  LibraryTrackItem,
  LocalLinkPreview,
  LocalSongCopy,
  LocalSongFacts,
  LocalTrackCandidate,
} from "@hooks/api/queries/library/types";

import type { LibraryLocalRequest } from "../../types";

export type FactKey = "title" | "artist" | "album" | "track" | "year" | "genre" | "cover";

export type CopyKey = "format" | "quality" | "length";

export interface FactRow {
  key: FactKey;
  now: string;
  after: string;
}

export interface CopyRow {
  key: CopyKey;
  have: string;
  mine: string;
}

export interface FactLabels {
  inFile: string;
  fromCatalog: string;
}

export interface CopyLabels {
  lossless: string;
  noFile: string;
  kbps: (kbps: number) => string;
}

export type JoinChoice = "ask" | "busy" | "single" | "pick";

export interface LocalTrackFlowProps {
  request: LibraryLocalRequest | null;
  onClose: () => void;
}

export interface LocalDialogProps {
  item: LibraryTrackItem;
  onClose: () => void;
}

export interface OwnSongRowProps {
  item: LibraryTrackItem;
}

export interface FindStepProps extends LocalDialogProps {
  query: string;
  onQueryChange: (query: string) => void;
  onPick: (candidate: LocalTrackCandidate) => void;
}

export interface PickedStepProps {
  item: LibraryTrackItem;
  picked: LocalTrackCandidate;
  onBack: () => void;
  onDone: () => void;
}

export interface SettledStepProps {
  item: LibraryTrackItem;
  preview: LocalLinkPreview;
  onBack: () => void;
  onDone: () => void;
}

export interface JoinStepProps extends SettledStepProps {
  existing: NonNullable<LocalLinkPreview["existing"]>;
}

export interface FactTableProps {
  caption: string;
  now: LocalSongFacts;
  after: LocalSongFacts;
}

export interface CopyTableProps {
  caption: string;
  have: LocalSongCopy | null;
  mine: LocalSongCopy | null;
}
