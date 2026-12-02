import type {
  AlbumLibraryState,
  MusicAlbum,
  MusicArtist,
  MusicPlaylist,
  MusicTrack,
  TrackLibraryState,
} from "@api/__generated__/types";

export type CatalogTileItem = MusicAlbum | MusicArtist | MusicPlaylist;

export type CatalogTrackColumns = "one" | "two";

export interface CatalogTrackRowProps {
  track: MusicTrack;
  state: TrackLibraryState | undefined;
  slot: number;
}

export interface CatalogTrackListProps {
  tracks: MusicTrack[];
  states: Record<string, TrackLibraryState>;
  label: string;
  columns?: CatalogTrackColumns;
}

export interface CatalogTileProps {
  item: CatalogTileItem;
  albumState: AlbumLibraryState | undefined;
  eager: boolean;
  wide: boolean;
}

export interface CatalogShelfProps {
  title: string;
  items: CatalogTileItem[];
  albumStates: Record<string, AlbumLibraryState>;
  eager?: boolean;
  onSeeAll?: () => void;
}

export interface CatalogGridProps {
  items: CatalogTileItem[];
  albumStates: Record<string, AlbumLibraryState>;
}

export interface CatalogSkeletonTileProps {
  round: boolean;
  wide: boolean;
}

export interface CatalogTrackListSkeletonProps {
  rows: number;
  columns?: CatalogTrackColumns;
}

export interface CatalogShelfSkeletonProps {
  round?: boolean;
}

export interface TrackStateBadgeProps {
  state: TrackLibraryState;
}

export interface AlbumStateBadgeProps {
  state: AlbumLibraryState;
}
