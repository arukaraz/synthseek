import type {
  AlbumLibraryState,
  ContentType,
  MusicItem,
  MusicTrack,
  TrackLibraryState,
} from "@api/__generated__/types";

export interface SearchOverviewProps {
  query: string;
  onSeeAll: (type: ContentType) => void;
}

export interface TopResultProps {
  item: MusicItem;
  exact: boolean;
  trackState: TrackLibraryState | undefined;
  albumState: AlbumLibraryState | undefined;
}

export interface TopTrackPreviewProps {
  track: MusicTrack;
}
