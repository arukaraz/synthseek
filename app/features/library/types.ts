import type { ContentType } from "@api/__generated__/types";
import type {
  LibraryAlbumItem,
  LibraryAlbumsInput,
  LibraryArtistItem,
  LibraryArtistsInput,
  LibraryPlaylistItem,
  LibraryPlaylistsInput,
  LibraryTrackItem,
  LibraryTracksInput,
} from "@hooks/api/queries/library/types";
import type { Selection } from "@hooks/ui/useSelection";
import type { ParseKeys } from "i18next";
import type { LucideIcon } from "lucide-react";

import type { LibrarySelection } from "./hooks/useLibrarySelection";
import type { LibraryUrlController } from "./hooks/useLibraryUrlState";

export type LibraryKey = ParseKeys<"library">;

export type LibraryView = "tracks" | "albums" | "artists" | "playlists" | "stations";

export type LibraryLayout = "table" | "grid";

export type SortDirection = "asc" | "desc";

export type TrackSort = NonNullable<LibraryTracksInput["sort"]>;
export type AlbumSort = NonNullable<LibraryAlbumsInput["sort"]>;
export type ArtistSort = NonNullable<LibraryArtistsInput["sort"]>;
export type PlaylistSort = NonNullable<LibraryPlaylistsInput["sort"]>;
export type PlaySort = Extract<TrackSort, "lastPlayed" | "myPlays" | "allPlays">;
export type StationSort = "name" | "recent" | "country";

export type LibraryDensity = "comfortable" | "compact" | "list";

export interface LibraryViewMemory {
  sort: string;
  dir?: SortDirection;
}

export interface LibraryMemory {
  view: LibraryView;
  sorts: Partial<Record<LibraryView, LibraryViewMemory>>;
}

export type CardChrome = "overlay" | "corner" | "bare";

export type FacetKey =
  | "status"
  | "origin"
  | "source"
  | "format"
  | "artist"
  | "requestedBy"
  | "albumId"
  | "genre"
  | "playlist"
  | "year"
  | "owner"
  | "libraryPath"
  | "country"
  | "tag";

export interface FacetDef {
  key: FacetKey;
  labelKey: LibraryKey;
  searchable: boolean;
  facetSearchKey?: "artist" | "genre" | "playlist" | "owner";
  staticValues?: readonly string[];
  labelNs?: "status" | "playbackSource" | "origin";
  hideWithoutChoice?: boolean;
}

export interface SortOptionDef<TSort extends string = string> {
  value: TSort;
  labelKey: LibraryKey;
  defaultDirection: SortDirection;
}

interface BaseViewConfig<TSort extends string> {
  view: LibraryView;
  labelKey: LibraryKey;
  icon: LucideIcon;
  layout: LibraryLayout;
  facets: FacetDef[];
  sortOptions: SortOptionDef<TSort>[];
  defaultSort: TSort;
  interactive: boolean;
  filterParamKeys: string[];
  searchPlaceholderKey: LibraryKey;
  emptyTitleKey: LibraryKey;
  emptyDescriptionKey: LibraryKey;
  emptyLibraryDescriptionKey: LibraryKey;
  emptyLibraryTitleKey?: LibraryKey;
}

interface ContentViewConfig<TSort extends string> extends BaseViewConfig<TSort> {
  contentType: ContentType;
}

export interface TracksViewConfig extends ContentViewConfig<TrackSort> {
  view: "tracks";
  layout: "table";
}

export interface AlbumsViewConfig extends ContentViewConfig<AlbumSort> {
  view: "albums";
  layout: "grid";
  getCardId: (item: LibraryAlbumItem) => string;
}

export interface ArtistsViewConfig extends ContentViewConfig<ArtistSort> {
  view: "artists";
  layout: "grid";
  getCardId: (item: LibraryArtistItem) => string;
}

export interface PlaylistsViewConfig extends ContentViewConfig<PlaylistSort> {
  view: "playlists";
  layout: "grid";
  getCardId: (item: LibraryPlaylistItem) => string;
}

export interface StationsViewConfig extends BaseViewConfig<StationSort> {
  view: "stations";
  layout: "table";
}

export type ViewConfig =
  | TracksViewConfig
  | AlbumsViewConfig
  | ArtistsViewConfig
  | PlaylistsViewConfig
  | StationsViewConfig;

export interface ViewConfigMap {
  tracks: TracksViewConfig;
  albums: AlbumsViewConfig;
  artists: ArtistsViewConfig;
  playlists: PlaylistsViewConfig;
  stations: StationsViewConfig;
}

export type LibraryViewCounts = Record<LibraryView, number | undefined>;

export type FilterParamMap = Partial<Record<string, string[]>>;

export interface FacetSearchState {
  artist?: string;
  genre?: string;
  playlist?: string;
  owner?: string;
}

export type LibraryFileTarget =
  | { scope: "track"; trackId: string; title: string; pathIds: string[] }
  | { scope: "album"; albumId: string; name: string; pathIds: string[] }
  | { scope: "tracks"; trackIds: string[]; pathIds: string[] }
  | { scope: "albums"; albumIds: string[]; pathIds: string[] };

export interface LibraryFileRequest {
  kind: "move" | "delete" | "edition";
  target: LibraryFileTarget;
}

export type LibraryFileJobKind = { kind: "move"; targetLabel: string } | { kind: "delete" };

export type LibraryFileJob = LibraryFileJobKind & {
  baseline: string | null;
  since: number;
  visible: boolean;
};

export interface LibraryFileActions {
  canMove: boolean;
  openMove: (target: LibraryFileTarget) => void;
  openDelete: (target: LibraryFileTarget) => void;
  openEdition: (target: LibraryFileTarget) => void;
}

export interface OriginChipProps {
  source: string;
}

export interface LibraryLocalRequest {
  kind: "find" | "tags";
  item: LibraryTrackItem;
}

export interface LibraryLocalActions {
  openFind: (item: LibraryTrackItem) => void;
  openTags: (item: LibraryTrackItem) => void;
}

export interface LibraryMenuAction {
  key: string;
  icon: LucideIcon;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  hint?: string;
  tone?: "default" | "danger";
  separated?: boolean;
}

export interface LibraryViewShell {
  filtersOpen: boolean;
  onFiltersOpenChange: (open: boolean) => void;
  onViewChange: (view: LibraryView) => void;
  onShowArtistTracks: (artist: string) => void;
  density: LibraryDensity;
  onDensityChange: (density: LibraryDensity) => void;
  phone: boolean;
  admin: boolean;
  selectMode: boolean;
  onSelectModeChange: (on: boolean) => void;
  onAddStation?: () => void;
  onNewPlaylist?: () => void;
  onClonePlaylist?: (playlistId: string) => void;
}

export interface NewPlaylistRequest {
  sourceId: string | null;
}

export interface NewPlaylistFlowProps {
  request: NewPlaylistRequest | null;
  onClose: () => void;
}

export interface LibraryViewModeProps {
  controller: LibraryUrlController;
  shell: LibraryViewShell;
}

export type AlbumSelection = Selection<LibraryAlbumItem>;

export interface SelectionShortcutTarget {
  selectedCount: number;
  setMany: (ids: string[], selected: boolean) => void;
  clear: () => void;
}

export interface AlbumsViewModeProps extends LibraryViewModeProps {
  selection: AlbumSelection;
  fileActions: LibraryFileActions;
}

export interface TracksViewModeProps extends LibraryViewModeProps {
  selection: LibrarySelection;
  fileActions: LibraryFileActions;
  localActions: LibraryLocalActions;
}
