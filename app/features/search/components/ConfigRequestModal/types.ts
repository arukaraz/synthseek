import type {
  AppRouter,
  ContentType,
  MusicItem,
  MusicTrack,
  RequestFormat,
  RequestMatchingMode,
} from "@api/__generated__/types";
import type { SelectMenuOption } from "@components/ui/SelectMenu";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

type RouterInputs = inferRouterInputs<AppRouter>;
type RouterOutputs = inferRouterOutputs<AppRouter>;

export type RequestPreset = RouterOutputs["requestPreset"]["mine"]["factory"];

export type RequestPresetOrigin = RouterOutputs["requestPreset"]["mine"]["effective"]["origin"];

export type DownloadSourceKey = NonNullable<RequestPreset["sourceChain"]>[number];

export type CatalogContents = RouterOutputs["music"]["getContents"];

export type CatalogContentEntry = CatalogContents["content"][number];

export interface CatalogEntryView {
  type?: unknown;
  track?: unknown;
}

export type AlbumDelegate = NonNullable<RouterInputs["requests"]["batchRequest"]["delegate"]>;

export type MonitorScope = AlbumDelegate["monitor"];

export type ArtistDelegateInput = RouterInputs["lidarr"]["delegateArtist"];

export type ArtistMonitorScope = ArtistDelegateInput["monitor"];

export type LidarrProfiles = RouterOutputs["lidarr"]["getProfiles"];

export type LidarrQualityProfile = LidarrProfiles["qualityProfiles"][number];

export type LidarrMetadataProfile = LidarrProfiles["metadataProfiles"][number];

export type LidarrRootFolder = LidarrProfiles["rootFolders"][number];

export type AcquisitionMode = "auto" | "manual" | "lidarr";

export interface AcquisitionSelection {
  mode: AcquisitionMode;
  order: DownloadSourceKey[];
  active: DownloadSourceKey[];
}

export type DownloadSourcesAvailability = RouterOutputs["settings"]["downloadSourcesAvailability"];

interface FitSubject {
  sources: DownloadSourceKey[];
  format: string;
}

export type FormatFit = FitSubject & ({ kind: "blocked" | "skipped" } | { kind: "native"; native: string });

export type PresetFit = FitSubject & { kind: "blocked" | "songs" };

export interface FormatFitNoteProps {
  selection: RequestSelection;
  offered: DownloadSourceKey[];
  availability: DownloadSourcesAvailability | undefined;
  locked: boolean;
  copy: RecipeCopyKind;
  onChange: (selection: RequestSelection) => void;
}

export interface PresetSongsNoticeProps {
  fit: PresetFit;
  action?: ReactNode;
}

export interface SourceRowLabels {
  labelKey: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export interface LidarrSelectionBase<M extends string> {
  rootFolderPath: string | undefined;
  qualityProfileId: number | undefined;
  metadataProfileId: number | undefined;
  monitor: M;
  tags: string[];
}

export type LidarrSelection = LidarrSelectionBase<MonitorScope>;

export type LidarrArtistSelection = LidarrSelectionBase<ArtistMonitorScope>;

export interface MonitorOption<M extends string> {
  value: M;
  labelKey: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export interface AlbumScopeChoice {
  value: "album" | "entireArtist";
  labelKey: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export type LidarrInputsProps =
  | {
      monitorMode: "album";
      value: LidarrSelection;
      onChange: (value: LidarrSelection) => void;
    }
  | {
      monitorMode: "artist";
      value: LidarrArtistSelection;
      onChange: (value: LidarrArtistSelection) => void;
    };

export interface LidarrProfileFieldsProps<M extends string> {
  value: LidarrSelectionBase<M>;
  onChange: (value: LidarrSelectionBase<M>) => void;
  monitorSlot: ReactNode;
}

export interface LidarrTagsInputProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions: string[];
}

export type LidarrSelectOption<T extends string | number> = SelectMenuOption<T>;

export interface LidarrSelectProps<T extends string | number> {
  label: string;
  placeholder: string;
  options: LidarrSelectOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export type ArtistMonitorScopeOption = MonitorOption<ArtistMonitorScope>;

export type ConfigRequestMode = "download" | "lidarr-artist" | "artist-tracks";

export type DestinationRequest = RouterInputs["library"]["paths"]["destination"];

export type DestinationPreview = RouterOutputs["library"]["paths"]["destination"];

export interface DestinationNoteProps {
  preview: DestinationPreview;
}

export type DestinationFieldProps = RecipeDestination;

export type RecipeRowKey = "source" | "quality" | "matching" | "peer" | "destination";

export type RestorableRowKey = Exclude<RecipeRowKey, "destination">;

export interface RecipeDestination {
  preview: DestinationPreview;
  value: string | null;
  onChange: (pathId: string | null) => void;
  refreshing: boolean;
}

export type RecipeCopyKind = "request" | "preset";

export interface RecipeCopyKeys {
  heading: ParseKeys<"search">;
  changes: ParseKeys<"search">;
  restoreAll: ParseKeys<"search">;
  restoreRow: ParseKeys<"search">;
}

export interface RequestRecipeProps {
  selection: RequestSelection;
  base: RequestSelection;
  onChange: (selection: RequestSelection) => void;
  locked: boolean;
  origin: RequestPresetOrigin | undefined;
  offered: DownloadSourceKey[];
  availability: DownloadSourcesAvailability | undefined;
  lidarrAvailable: boolean;
  lidarrSlot: ReactNode;
  destination: RecipeDestination | null;
  copy: RecipeCopyKind;
}

export interface RecipeRowProps {
  label: string;
  value: string;
  restoreLabel: string;
  changed: boolean;
  locked: boolean;
  open: boolean;
  onToggle: () => void;
  onRestore: () => void;
  dataCy?: string;
  children: ReactNode;
}

export interface SourceEditorProps {
  selection: AcquisitionSelection;
  offered: DownloadSourceKey[];
  lidarrAvailable: boolean;
  lidarrSlot: ReactNode;
  onChange: (selection: AcquisitionSelection) => void;
}

export interface SourceOrderListProps {
  selection: AcquisitionSelection;
  onChange: (selection: AcquisitionSelection) => void;
  compact: boolean;
  ariaLabelledBy?: string;
  ariaLabel?: string;
}

export interface SelectionEditorProps {
  value: RequestSelection;
  onChange: (value: RequestSelection) => void;
}

export interface QualityEditorProps extends SelectionEditorProps {
  losslessAvailable: boolean;
}

export interface EditorFieldProps {
  label: string;
  help?: string;
  children: ReactNode;
}

export interface ChoicePillOption<T extends string> {
  value: T;
  label: string;
}

export interface ChoicePillsProps<T extends string> {
  ariaLabel: string;
  options: ReadonlyArray<ChoicePillOption<T>>;
  value: T;
  onChange: (value: T) => void;
}

export interface KeepRequestingControl {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export interface RequestFooterProps {
  summary: string | null;
  note: string | null;
  keepRequesting?: KeepRequestingControl;
  children: ReactNode;
}

export interface LossFallbackOption {
  value: RequestMatchingMode;
  labelKey: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export interface ConfigRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: MusicItem | null;
  itemType: ContentType;
  mode?: ConfigRequestMode;
  onSuccess?: (itemName: string) => void;
  parentAlbum?: MusicItem | null;
  preloadedTracks?: MusicTrack[];
  keepRequesting?: KeepRequestingControl;
}

export interface BitrateOption {
  value: number;
  label: string;
  descriptionKey: ParseKeys<"search">;
}

export interface MatchingOption {
  value: "strict" | "flexible";
  labelKey: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export type QualityMode = "standard" | "lossless";

export interface QualityModeOption {
  value: QualityMode;
  labelKey: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export interface UploadSpeedOption {
  value: number;
  label?: string;
  labelKey?: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export type AvailabilityMode = "any" | "free";

export interface RequestSelection {
  qualityMode: QualityMode;
  bitrate: number;
  format: RequestFormat;
  bitrateMatching: RequestMatchingMode;
  formatMatching: RequestMatchingMode;
  minUploadSpeed: number;
  availability: AvailabilityMode;
  acquisition: AcquisitionSelection;
}

export interface AvailabilityOption {
  value: AvailabilityMode;
  labelKey: ParseKeys<"search">;
  descriptionKey: ParseKeys<"search">;
}

export interface ConfigHeaderProps {
  name: string;
  artist?: string;
  image?: string;
  year?: string;
  itemType: ContentType;
  totalTracks?: number;
  albumName?: string;
}

export interface Option<T extends string | number> {
  value: T;
  label: string;
  description: string;
}

export interface OptionGridProps<T extends string | number> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  columns?: 2 | 4;
  showCheckmark?: boolean;
  disabled?: boolean;
}
