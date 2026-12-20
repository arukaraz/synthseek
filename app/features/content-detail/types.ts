import type { MusicAlbum, MusicArtist, MusicTrack } from "@api/__generated__/types";
import type { PlayableTracksTarget } from "@hooks/api/queries/library/types";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { TracklistTrack } from "./components/Tracklist/types";

export type DetailMode = "artist" | "album" | "playlist";

export type PlaylistSource = "library" | "catalog" | "preloaded";

export interface ReviewSide {
  libraryArtistId: string;
  catalogArtistId: string | null;
  name: string;
}

export interface ArtistReview {
  sides: readonly [ReviewSide, ReviewSide];
  current: 0 | 1;
}

export interface DetailTarget {
  review?: ArtistReview;
  mode: DetailMode;
  id: string;
  name: string;
  artistName: string;
  cover: string | null;
  playlistSource?: PlaylistSource;
  preloadedTracks?: TracklistTrack[];
  requestDisabled?: boolean;
  requestDisabledTooltip?: string | null;
  openWorkshop?: boolean;
}

export interface ContentDetailModalProps {
  open: boolean;
  session?: number;
  onClose: () => void;
  target: DetailTarget | null;
  actions: ContentDetailActions;
}

export interface DetailSectionLead {
  icon: LucideIcon;
  subtitle: string;
}

export interface DetailSectionProps {
  title: string;
  isLoading: boolean;
  isEmpty?: boolean;
  skeletonHeight?: string;
  count?: ReactNode;
  lead?: DetailSectionLead;
  inlineSlot?: ReactNode;
  trailingSlot?: ReactNode;
  children?: ReactNode;
  errorMessage?: string | null;
}

export interface DetailEmptyProps {
  message: string;
}

export interface ArtistIdentityWidgetProps {
  catalogArtistId: string;
  artistName: string;
}

export type StatsWidgetSlot = "stats" | "about";

export interface ArtistStatsWidgetProps {
  catalogArtistId: string;
  artistName: string;
  mbid: string | null;
  slot: StatsWidgetSlot;
}

export interface ArtistTopTracksWidgetProps {
  artist: ArtistRequestInput;
}

export interface ArtistHoldingsWidgetProps {
  libraryArtistId: string;
}

export interface ReviewSwitchProps {
  review: ArtistReview;
  onSwitch: (next: ArtistReview) => void;
}

export interface ArtistSimilarWidgetProps {
  markedName?: string;
  catalogArtistId: string;
  artistName: string;
  onSelectArtist: (target: DetailTarget) => void;
}

export interface ArtistDiscographyWidgetProps {
  catalogArtistId: string;
  artistName: string;
  onSelectAlbum: (target: DetailTarget) => void;
}

export interface AlbumDetailWidgetProps {
  catalogAlbumId: string;
}

export interface AlbumStatsWidgetProps {
  catalogAlbumId: string;
  artistName: string;
  albumName: string;
  trackCount: number | null;
  slot: StatsWidgetSlot;
}

export interface AlbumCreditsWidgetProps {
  catalogAlbumId: string;
  releaseDate: string | null;
  label: string | null;
  recordType: string | null;
  length: string | null;
}

export interface ArtistShowsWidgetProps {
  catalogArtistId: string;
}

export interface AlbumPurchaseLinksWidgetProps {
  catalogAlbumId: string;
}

export interface ArtistSupportLinksWidgetProps {
  catalogArtistId: string;
  artistName: string;
}

export interface MoreFromArtistWidgetProps {
  artistExternalId: string | null;
  artistName: string;
  excludeAlbumId: string;
  onSelectAlbum: (target: DetailTarget) => void;
}

export type StatValue = number | null;

export interface StatItem {
  label: string;
  value: StatValue;
}

export interface FactItem {
  label: string;
  value: string | null;
  items?: string[];
}

export interface ContentCardItem {
  id: string;
  title: string;
  subtitle: string | null;
  image: string | null;
  inLibrary: boolean;
  libraryTrackCount: number;
  totalTracks: number;
}

export interface ContentCardProps {
  item: ContentCardItem;
  onSelect: (item: ContentCardItem) => void;
}

export type MusicCollectionItem = MusicArtist | MusicAlbum;

export interface AlbumRequestInput {
  id: string;
  name: string;
  artistName: string;
  cover: string | null;
  genres?: string[];
}

export interface ArtistRequestInput {
  id: string;
  name: string;
  cover: string | null;
}

export interface PlaylistRequestInput {
  id: string;
  name: string;
  cover: string | null;
  totalTracks: number;
  tracks: TracklistTrack[];
}

export interface TopTracksRequestInput {
  artist: ArtistRequestInput;
  tracks: TracklistTrack[];
}

export interface PlaylistPreloadedTargetInput {
  id: string;
  name: string;
  cover: string | null;
  tracks: MusicTrack[];
  requestDisabled?: boolean;
  requestDisabledTooltip?: string | null;
}

export interface TrackRequestInput {
  id: string;
  title: string;
  artistName: string;
  durationMs: number;
  trackNumber: number;
  discNumber: number;
  isrc: string | null;
  album: { externalId: string; name: string; cover: string | null } | null;
}

export type RequestIntent = "direct" | "customize";

export interface ContentDetailActions {
  requestAlbum: (input: AlbumRequestInput, intent?: RequestIntent) => void;
  requestArtist: (input: ArtistRequestInput) => void;
  requestTrack: (input: TrackRequestInput, intent?: RequestIntent) => void;
  requestPlaylist: (input: PlaylistRequestInput, intent?: RequestIntent) => void;
  requestTopTracks: (input: TopTracksRequestInput, intent?: RequestIntent) => void;
}

export interface ContentDetailActionsProviderProps {
  actions: ContentDetailActions;
  children: ReactNode;
}

export interface ContentDetailCloseProviderProps {
  onClose: () => void;
  children: ReactNode;
}

export type DetailCloseRule = "start" | "phone";

export interface DetailPlayback {
  play: (target: PlayableTracksTarget) => Promise<void>;
  shuffle: (target: PlayableTracksTarget) => Promise<void>;
  radio: (target: PlayableTracksTarget) => Promise<void>;
  enqueue: (target: PlayableTracksTarget) => Promise<void>;
  playTrack: (trackId: string) => Promise<void>;
  playTrackFrom: (target: PlayableTracksTarget, trackId: string) => Promise<void>;
}
