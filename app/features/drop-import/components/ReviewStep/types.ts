import type { inferRouterOutputs } from "@trpc/server";
import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

import type { AppRouter } from "@api/__generated__/types";
import type { FilterSortFilterOption } from "@components/ui/FilterSortDropdown";
import type { DropImportRejectedEntry } from "@hooks/api";

import type {
  DropImportBatchWithFiles,
  DropImportDestination,
  DropImportFile,
  DropImportIdentityConflict,
  DropImportMatch,
  DropImportOwnTags,
  DropImportUploader,
  FileStanding,
  LeftOutReason,
  NeedReason,
  ResultKind,
  ReviewCounts,
  ReviewPhase,
} from "../../types";
import type { StatusChipTone } from "../../styles";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type SongCandidates = RouterOutputs["import"]["songCandidates"];
export type SongCandidate = SongCandidates["candidates"][number];
export type SongFit = NonNullable<SongCandidate["fit"]>;
export type AlbumGroup = RouterOutputs["import"]["albumGroup"];
export type AlbumGroupTrack = AlbumGroup["tracks"][number];
export type AlbumEdition = AlbumGroup["editions"][number];

export type ReviewTab = "identified" | "needs";

export type NeedFilter = "all" | NeedReason;

export type ResultFilter = "all" | ResultKind;

export type TabMode = { kind: "auto" } | { kind: "follow" } | { kind: "fixed"; tab: ReviewTab };

export type CoverSource = { kind: "catalog"; url: string } | { kind: "staged"; src: string } | { kind: "none" };

export type OwnTagField =
  | "title"
  | "artist"
  | "albumArtist"
  | "album"
  | "trackNumber"
  | "discNumber"
  | "year"
  | "genre"
  | "isrc";

export type OwnTextField = Exclude<OwnTagField, "trackNumber" | "discNumber" | "year">;

export type OwnNumberField = Exclude<OwnTagField, OwnTextField>;

export type SharedTagField = "artist" | "album" | "year" | "genre";

export interface AlbumGroupView {
  id: string;
  key: string;
  title: string;
  artist: string;
  cover: string | null;
  members: DropImportFile[];
  misfits: DropImportFile[];
  doubts: DropImportFile[];
  state: "ready" | "added";
}

export interface FileEntry {
  kind: "file";
  key: string;
  selectKey: string;
  file: DropImportFile;
  standing: FileStanding;
  need: NeedReason | null;
  fellows: DropImportFile[];
  leftOut: LeftOutReason | null;
}

export interface AlbumEntry {
  kind: "album";
  key: string;
  selectKey: string;
  album: AlbumGroupView;
}

export type ReviewEntry = FileEntry | AlbumEntry;

export type RowSubtitle =
  | { kind: "text"; text: string }
  | { kind: "song"; artist: string | null; album: string }
  | { kind: "quality" }
  | { kind: "unreadable" }
  | { kind: "leftOut" }
  | { kind: "noTags" }
  | { kind: "secondCopy"; title: string }
  | { kind: "copies"; artist: string; count: number };

export interface RowText {
  title: string | null;
  subtitle: RowSubtitle;
}

export interface RowChip {
  tone: StatusChipTone;
  key: ParseKeys<"library">;
}

export interface ReviewModel {
  byId: ReadonlyMap<string, FileEntry>;
  counts: ReviewCounts;
  needs: FileEntry[];
  results: ReviewEntry[];
  albums: AlbumGroupView[];
}

export interface ReviewViewState {
  tabMode: TabMode;
  selected: string | null;
  pinned: boolean;
  query: string;
  needFilter: NeedFilter;
  resultFilter: ResultFilter;
  checkedIds: readonly string[];
  multiIds: readonly string[];
}

export interface ReviewShown {
  tab: ReviewTab;
  needFilter: NeedFilter;
  resultFilter: ResultFilter;
  entries: ReviewEntry[];
  selection: string | null;
  checked: DropImportFile[];
  multi: DropImportFile[];
}

export interface ReviewView extends ReviewShown {
  batch: DropImportBatchWithFiles;
  phase: ReviewPhase;
  trusted: boolean;
  model: ReviewModel;
  query: string;
  setQuery: (query: string) => void;
  setTab: (tab: ReviewTab) => void;
  setNeedFilter: (filter: NeedFilter) => void;
  setResultFilter: (filter: ResultFilter) => void;
  select: (key: string) => void;
  step: (key: string) => void;
  follow: (key: string) => void;
  reveal: (key: string) => void;
  stay: () => void;
  toggleChecked: (fileId: string) => void;
  clearChecked: () => void;
  showMulti: (fileIds: readonly string[]) => void;
  findingId: string | null;
  setFindingId: (fileId: string | null) => void;
  detailOpen: boolean;
  closeDetail: () => void;
}

export interface ReviewSteps {
  note: string | null;
  busy: boolean;
  draftOf: (file: DropImportFile) => DropImportOwnTags;
  setDraft: (file: DropImportFile, tags: DropImportOwnTags) => void;
  pick: (file: DropImportFile, candidate: SongCandidate) => void;
  saveTags: (file: DropImportFile, tags: DropImportOwnTags) => void;
  saveTagsOf: (entries: readonly { file: DropImportFile; tags: DropImportOwnTags }[], note: string) => void;
  commitTags: (file: DropImportFile, tags?: DropImportOwnTags) => void;
  fillFromName: (file: DropImportFile) => void;
  resetTags: (file: DropImportFile) => void;
  chooseCover: (file: DropImportFile, image: File) => void;
  keepChecked: () => void;
  leaveOut: (file: DropImportFile) => void;
  leaveOutMany: (files: readonly DropImportFile[]) => void;
  leaveOutChecked: () => void;
  putBack: (file: DropImportFile) => void;
  swapTwin: (leftOut: DropImportFile) => void;
  keepTwin: (file: DropImportFile) => void;
  resolveCopy: (file: DropImportFile, choice: "existing" | "mine") => void;
  setEdition: (albumId: string, editionId: string) => void;
  assignTrack: (file: DropImportFile, trackId: string | null) => void;
  leaveAlbum: (file: DropImportFile) => void;
  dissolveAlbum: (albumId: string) => void;
  add: () => void;
  undo: () => void;
  addFiles: (files: File[]) => void;
  isAddingFiles: boolean;
}

export type ReviewDesk = ReviewView & ReviewSteps;

export interface ReviewStepProps {
  batch: DropImportBatchWithFiles;
  rejected: DropImportRejectedEntry[];
  uploader: DropImportUploader;
  onRejected: (entries: DropImportRejectedEntry[]) => void;
  onAdd: () => void;
  onForward: () => void;
  onClose: () => void;
}

export interface UseReviewStepsArgs {
  view: ReviewView;
  uploader: DropImportUploader;
  onRejected: (entries: DropImportRejectedEntry[]) => void;
}

export interface DeskProps {
  desk: ReviewDesk;
}

export interface FileDeskProps extends DeskProps {
  file: DropImportFile;
}

export interface ProgressSegment {
  key: string;
  tone: StatusChipTone;
  labelKey: ParseKeys<"library">;
  count: number;
}

export interface TwinCompareRow {
  key: "quality" | "length" | "size";
  first: string;
  second: string;
}

export interface NamedFile {
  file: DropImportFile;
  tags: DropImportOwnTags;
}

export interface DetailPaneProps extends DeskProps {
  hiddenOnPhone: boolean;
}

export interface MultiFileRowProps extends FileDeskProps {
  tags: DropImportOwnTags;
}

export interface SharedTagInputProps extends DeskProps {
  field: SharedTagField;
  files: readonly NamedFile[];
}

export interface ProgressStripProps {
  counts: ReviewCounts;
  phase: ReviewPhase;
  rejected: DropImportRejectedEntry[];
  hiddenOnPhone: boolean;
}

export interface ReviewToolbarProps<F extends string> {
  query: string;
  onQueryChange: (query: string) => void;
  filter: F;
  onFilterChange: (filter: F) => void;
  filterLabel: string;
  options: ReadonlyArray<FilterSortFilterOption<F>>;
}

export interface RowShellProps {
  rowKey: string;
  selected: boolean;
  dimmed: boolean;
  onSelect: () => void;
  onStep: (direction: 1 | -1) => void;
  children: ReactNode;
}

export interface FileRowProps extends DeskProps {
  entry: FileEntry;
  selected: boolean;
  onStep: (direction: 1 | -1) => void;
}

export interface AlbumRowProps extends DeskProps {
  entry: AlbumEntry;
  selected: boolean;
  onStep: (direction: 1 | -1) => void;
}

export interface CoverThumbProps {
  cover: CoverSource;
  className?: string;
}

export interface FileHeadProps {
  file: DropImportFile;
}

export interface SongLineProps {
  trackId: string;
  title: string;
  artist: string;
  album: string;
  image: string | null;
  durationSeconds: number;
  hasPreview: boolean;
  fileSeconds: number | null;
  slot?: number;
  chips?: ReactNode;
  action?: ReactNode;
}

export interface MatchedSongProps {
  match: DropImportMatch;
  chips?: ReactNode;
}

export interface ConflictTableProps {
  conflict: DropImportIdentityConflict;
  caption: string;
}

export interface TwinDetailProps extends FileDeskProps {
  fellows: readonly DropImportFile[];
}

export interface FileDetailProps extends DeskProps {
  entry: FileEntry;
}

export interface SongFinderProps extends FileDeskProps {
  closable: boolean;
}

export interface SongSearchState<C extends SongCandidate> {
  isLoading: boolean;
  isError: boolean;
  fromLink: boolean;
  candidates: readonly C[];
}

export interface SongSearchPanelProps<C extends SongCandidate> {
  query: string;
  onQueryChange: (query: string) => void;
  search: SongSearchState<C>;
  fileSeconds: number | null;
  busy: boolean;
  onPick: (candidate: C) => void;
  extraChipOf?: (candidate: C) => ReactNode;
  trailing?: ReactNode;
}

export interface PickOrFillProps extends FileDeskProps {
  hint: string;
  closable: boolean;
}

export interface OwnTagsEditorProps {
  caption: string;
  hasFileCover: boolean;
  tags: DropImportOwnTags;
  idPrefix: string;
  disabled: boolean;
  onChange: (tags: DropImportOwnTags) => void;
  onCommit?: (tags?: DropImportOwnTags) => void;
  onCover: (image: File) => void;
}

export interface FileActionButtonProps extends FileDeskProps {
  label?: string;
}

export interface SavedTableProps {
  file: DropImportFile;
  match: DropImportMatch;
}

export interface SavedRow {
  key: "title" | "artist" | "album" | "track" | "year" | "genre" | "cover";
  inFile: string;
  saved: string;
}

export interface GoesToProps {
  destination: DropImportDestination | null;
}

export interface SignalChipsProps {
  file: DropImportFile;
}

export interface FitChipProps {
  fit: SongFit | null;
}

export interface TwinCopyProps extends FileDeskProps {
  label: string;
}

export interface AlbumDetailProps extends DeskProps {
  album: AlbumGroupView;
}

export interface AlbumMappingRowProps extends FileDeskProps {
  tracks: readonly AlbumGroupTrack[];
}

export interface AlbumEditionRowProps {
  edition: AlbumEdition;
  picked: boolean;
  disabled: boolean;
  onPick: () => void;
}

export interface LeftOutDetailProps extends FileDeskProps {
  reason: LeftOutReason;
}

export interface ReviewFooterProps extends DeskProps {
  onAdd: () => void;
  onForward: () => void;
  onClose: () => void;
}

export interface NameParts {
  title: string;
  artist: string | null;
  album: string | null;
  trackNumber: number | null;
}
