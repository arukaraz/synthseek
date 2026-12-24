import type { AppRouter, MusicTrack } from "@api/__generated__/types";
import type { QueuePresence } from "@components/ui/QueueAddButton";
import type { SuggestedTrackToAdd } from "@hooks/api/mutations/playlists/types";
import type {
  PlaylistDetail,
  PlaylistSmartDefinition,
  SmartRuleInput,
  SmartSetInput,
} from "@hooks/api/queries/playlists/types";
import type { SetSlot, WidgetDraft } from "@hooks/api/queries/widgets/types";
import type { inferRouterOutputs } from "@trpc/server";
import type { LucideIcon } from "lucide-react";
import type { PlaylistOrigin } from "@utils/playlist";
import type { ReactNode } from "react";

import type { DetailTarget } from "../../types";
import type { TracklistTrack } from "../Tracklist/types";
import type { NEW_PLAYLIST_TYPES } from "./constants";

type M3uImportReport = inferRouterOutputs<AppRouter>["playlists"]["importM3u"];

export type WorkshopTrack = TracklistTrack & { requestId: string };

export type WorkshopTab = "tracks" | "suggested" | "rule" | "preview" | "details";

export type NewPlaylistType = (typeof NEW_PLAYLIST_TYPES)[number];

export interface SearchCandidate {
  item: MusicTrack;
  track: SuggestedTrackToAdd;
}

export interface SuggestedEmptyProps {
  message?: "workshop.suggestedEmpty" | "workshop.suggestedAfterCreate";
}

export interface WorkshopEmptyProps {
  icon: LucideIcon;
  message: string;
}

export interface ManualSearchProps {
  listedRequestIds: ReadonlySet<string>;
  listedExternalIds: ReadonlySet<string>;
  onAdd: (candidate: SearchCandidate) => void;
}

export interface DraftTracksProps {
  tracks: WorkshopTrack[];
  search: ReactNode;
  onChange: (tracks: WorkshopTrack[]) => void;
}

export interface WorkshopPaneSpec {
  tab: Exclude<WorkshopTab, "details">;
  content: ReactNode;
  count?: number;
}

export interface WorkshopLayoutProps {
  header: ReactNode;
  details: ReactNode;
  main: WorkshopPaneSpec | null;
  side: WorkshopPaneSpec | null;
  initialTab: WorkshopTab;
  failed?: boolean;
  requestedTab?: WorkshopTab | null;
}

export interface SetWorkshopProps extends SavedWorkshopProps {
  smart: Extract<PlaylistSmartDefinition, { kind: "set" }>;
}

export interface MemberWorkshopProps extends SavedWorkshopProps {
  smart: Extract<PlaylistSmartDefinition, { kind: "member" }>;
}

export interface RecipeWorkshopProps extends SavedWorkshopProps {
  smart: Extract<PlaylistSmartDefinition, { kind: "recipe" }>;
}

export interface RecipePreviewProps {
  draft: WidgetDraft;
  name: string;
  timeZone: string;
}

export interface SmartFrameProps extends SavedWorkshopProps {
  action?: WorkshopActionProps;
  main: ReactNode;
  side: ReactNode;
  facts: WorkshopFact[];
  versions?: ReactNode;
  requestedTab?: WorkshopTab | null;
}

export interface ChoiceOption<TValue extends string> {
  value: TValue;
  title: string;
  hint: string;
}

export interface ChoiceGridProps<TValue extends string> {
  options: ChoiceOption<TValue>[];
  value: TValue;
  disabled?: boolean;
  locked?: boolean;
  onChange?: (value: TValue) => void;
}

export interface DescriptionFieldProps {
  value: string;
  maxChars?: number;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export interface DescriptionDraft {
  value: string;
  change: (value: string) => void;
  finish: () => void;
}

export interface WorkshopFact {
  label: string;
  value: string;
}

export interface WorkshopPlayback {
  onPlay: () => Promise<void>;
  onShuffle: () => Promise<void>;
  onEnqueue: () => Promise<void>;
}

export interface WorkshopActionProps {
  label: string;
  pending: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export interface SavedWorkshopProps extends PlaylistWorkshopProps {
  playlist: PlaylistDetail;
}

export interface SmartWorkshopProps extends SavedWorkshopProps {
  smart: PlaylistSmartDefinition;
}

export interface PreviewPaneProps {
  playlistId: string | null;
  set: SmartSetInput;
  onBan?: (requestId: string) => void;
  version?: VersionPreview | null;
}

export interface VersionPreview {
  version: number;
  currentRequestIds: ReadonlySet<string>;
  keeping: boolean;
  onDiscard: () => void;
  onKeep: () => void;
}

export interface VersionPaneProps {
  playlistId: string;
  preview: VersionPreview;
}

export interface PreviewShellProps {
  subtitle: string;
  playlistId: string | null;
  version: number | null;
  bar?: ReactNode;
  tracks: TracklistTrack[];
  loading: boolean;
  onBan?: (requestId: string) => void;
}

export interface PreviewRowProps {
  track: TracklistTrack;
  position: number;
  onBan?: (requestId: string) => void;
}

export interface VersionsListProps {
  playlistId: string;
  name: string;
  keep: number;
  trackCount: number;
  previewing: number | null;
  kept: number | null;
  onPreview: (version: number | null) => void;
}

export interface SavedCopy {
  name: string;
  tracks: number;
  version: number | null;
}

export type MemberRowKey = "lists" | "where" | "mix" | "refresh" | "onRefresh" | "outside" | "never";

export interface MemberRuleProps {
  playlistName: string;
  member: Extract<PlaylistSmartDefinition, { kind: "member" }>;
  slot: SetSlot;
  onSlotChange: (change: (slot: SetSlot) => SetSlot) => void;
}

export interface NewPlaylistWorkshopProps {
  sourceId: string | null;
  onExit: () => void;
  onClose: () => void;
  onCreated: (playlist: { id: string; name: string }) => void;
}

export interface NewPlaylistFormProps extends Omit<NewPlaylistWorkshopProps, "sourceId"> {
  initial: NewPlaylistInitial;
}

export interface NewPlaylistInitial {
  type: NewPlaylistType;
  name: string;
  description: string;
  visibility: "shared" | "private";
  origin: string | null;
  cloned: boolean;
  tracks: WorkshopTrack[];
  set: SmartSetInput;
  rule: SmartRuleInput | null;
}

export interface NewDetailsProps {
  name: string;
  description: string;
  type: NewPlaylistType;
  typeLocked: boolean;
  visibility: "shared" | "private";
  origin: string | null;
  trackCount: number;
  minutes: number;
  inLibrary: number;
  facts: WorkshopFact[];
  onName: (value: string) => void;
  onDescription: (value: string) => void;
  onType: (value: NewPlaylistType) => void;
  onVisibility: (value: "shared" | "private") => void;
}

export type WorkshopLock = PlaylistDetail["tracksLock"];

export type WorkshopLimits = PlaylistDetail["editLimits"];

export type SaveOrder = (trackIds: string[], settled: () => void) => void;

export interface PlaylistOrder {
  ordered: WorkshopTrack[];
  arrange: (trackIds: string[]) => void;
  commit: () => Promise<void>;
  place: (trackIds: string[]) => void;
  placeSoon: (trackIds: string[]) => void;
}

export type SaveName = (name: string) => Promise<void>;

export interface PlaylistNameDraft {
  draft: string;
  shown: string;
  change: (value: string) => void;
  finish: () => Promise<void>;
  commit: () => Promise<void>;
  revert: (name: string) => Promise<void>;
}

export interface PlaylistWorkshopProps {
  target: DetailTarget;
  onExit: () => void;
  onClose: () => void;
  onNavigate: (target: DetailTarget) => void;
}

export interface WorkshopHeaderProps {
  name: string;
  cover: string | null;
  trackCount: number;
  minutes: number;
  inLibrary: number;
  playback?: WorkshopPlayback;
  action?: WorkshopActionProps;
  removal?: WorkshopRemoval;
  onExit: () => void;
}

export interface WorkshopRemoval {
  playlistId: string;
  onDeleted: () => void;
}

export interface WorkshopCoverProps {
  playlistId: string;
  name: string;
  cover: string | null;
  hasCustomCover: boolean;
  maxBytes: number;
  accept: string[];
}

export interface WorkshopFilesProps {
  playlistId: string;
  name: string;
  canImport: boolean;
  maxChars: number;
  settleEdits: () => Promise<void>;
}

export interface M3uPreview {
  content: string;
  report: M3uImportReport;
}

export interface WorkshopDetailsProps {
  playlistId: string;
  name: string;
  cover: string | null;
  hasCustomCover: boolean;
  canEditTracks: boolean;
  limits: WorkshopLimits;
  origin: PlaylistOrigin;
  visibility: "shared" | "private";
  sourceProvider: string | null;
  syncEnabled: boolean;
  canRename: boolean;
  nameDraft: PlaylistNameDraft;
  trackCount: number;
  minutes: number;
  inLibrary: number;
  settleEdits: () => Promise<void>;
  onDeleted: () => void;
  description: DescriptionDraft;
  descriptionMax: number;
  type: NewPlaylistType;
  facts: WorkshopFact[];
  versions?: ReactNode;
}

export interface WorkshopNameProps {
  canRename: boolean;
  nameDraft: PlaylistNameDraft;
  maxChars: number;
}

export interface WorkshopSyncRowProps {
  playlistId: string;
  excludeServer: string | null;
}

export interface WorkshopSurfaceProps {
  open: boolean;
  name: string;
  onExit: () => void;
  children: ReactNode;
}

export interface WorkshopTracksProps {
  playlistId: string;
  order: PlaylistOrder;
  lock: WorkshopLock;
  onArtistNavigate: (track: TracklistTrack) => void;
  onClose: () => void;
  search?: ReactNode;
}

export interface WorkshopTrackRowProps {
  selectable?: boolean;
  track: WorkshopTrack;
  position: number;
  presence: QueuePresence;
  editable: boolean;
  selected: boolean;
  onSelect: (extend: boolean) => void;
  onPlay?: () => Promise<unknown>;
  onTogglePlay?: () => void;
  onRemove: () => void;
  onNudge: (delta: number) => void;
  onDrop: () => void;
  onArtistNavigate: () => void;
  onRetry: () => void;
  isRetrying: boolean;
}

export interface WorkshopFieldProps {
  label: string;
  children: ReactNode;
}
