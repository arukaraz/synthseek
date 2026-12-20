import {
  type AppRouter,
  type MusicAlbum,
  type MusicArtist,
  type MusicImage,
  type MusicItem,
  type MusicPlaylist,
  type MusicPlaylistTrack,
  type MusicTrack,
  RequestStatus,
} from "@api/__generated__/types";
import type { inferRouterOutputs } from "@trpc/server";
import i18n from "@locale";
import { formatCalendarDate } from "@utils/formatters";
import { isRequestedStatus, isRetryableStatus } from "@utils/status-helpers";
import { capitalize } from "@utils/string";
import type { TFunction } from "i18next";
import type { CSSProperties } from "react";

import {
  ARTIST_TYPE_LABEL_KEYS,
  DISCOVER_ROUTE,
  ESCAPE_REVERTS_SELECTOR,
  MISSING_CATALOG_IDS,
  PLAYS_HUNDRED_K,
  PLAYS_MILLION,
  SEARCH_ROUTE,
} from "./constants";
import type { TracklistTrack } from "./components/Tracklist/types";
import type { HeroRequestState } from "./components/DetailHero/types";
import type {
  AlbumRequestInput,
  ArtistRequestInput,
  ArtistReview,
  ContentCardItem,
  DetailTarget,
  FactItem,
  PlaylistPreloadedTargetInput,
  ReviewSide,
  TrackRequestInput,
} from "./types";

export function keepEscapeOnRevertingField(event: KeyboardEvent): void {
  if (event.target instanceof Element && event.target.closest(ESCAPE_REVERTS_SELECTOR) !== null) {
    event.preventDefault();
  }
}

export function isFullyInLibrary(item: Pick<ContentCardItem, "libraryTrackCount" | "totalTracks">): boolean {
  return item.totalTracks > 0 && item.libraryTrackCount >= item.totalTracks;
}

function artistTypeMessageKey(
  normalized: string
): (typeof ARTIST_TYPE_LABEL_KEYS)[keyof typeof ARTIST_TYPE_LABEL_KEYS] | null {
  const lowered = normalized.toLowerCase();
  for (const [rawValue, messageKey] of Object.entries(ARTIST_TYPE_LABEL_KEYS)) {
    if (rawValue === lowered) return messageKey;
  }
  return null;
}

export function humanizeArtistType(rawType: string | null, t: TFunction<"contentDetail">): string | null {
  if (!rawType) return null;
  const normalized = rawType.trim();
  if (normalized.length === 0) return null;
  const messageKey = artistTypeMessageKey(normalized);
  if (messageKey) return t(messageKey);
  return capitalize(normalized);
}

export function formatBorn(bornDate: string | null, bornPlace: string | null): string | null {
  const date = formatCalendarDate(bornDate);
  if (date === null) return bornPlace ? bornPlace : null;
  return bornPlace ? `${date} · ${bornPlace}` : date;
}

export interface TrackStatusCounts {
  completeCount: number;
  failedCount: number;
  requestedCount: number;
  listedCount: number;
  extraCount: number;
  playableCount: number;
}

export function deriveTrackStatusCounts(tracks: TracklistTrack[]): TrackStatusCounts {
  let completeCount = 0;
  let failedCount = 0;
  let requestedCount = 0;
  let listedCount = 0;
  let extraCount = 0;
  let playableCount = 0;
  for (const track of tracks) {
    const complete = track.status === RequestStatus.enum.complete;
    if (complete) playableCount += 1;
    if (track.extra) {
      extraCount += 1;
      continue;
    }
    listedCount += 1;
    if (complete) completeCount += 1;
    if (track.status === RequestStatus.enum.failed) failedCount += 1;
    if (isRequestedStatus(track.status)) requestedCount += 1;
  }
  return { completeCount, failedCount, requestedCount, listedCount, extraCount, playableCount };
}

export function tracklistCountLabel(counts: TrackStatusCounts, t: TFunction<"contentDetail">): string {
  const base = t("tracklistCount", { inLibrary: counts.completeCount, total: counts.listedCount });
  if (counts.extraCount === 0) return base;
  return t("tracklistCountWithExtra", {
    inLibrary: counts.completeCount,
    total: counts.listedCount,
    count: counts.extraCount,
  });
}

export function computeRequestState({
  requestedTrackCount,
  failedTrackCount,
  libraryTrackCount,
  totalTracks,
}: {
  requestedTrackCount: number;
  failedTrackCount: number;
  libraryTrackCount: number;
  totalTracks: number;
}): HeroRequestState {
  const inProgressCount = requestedTrackCount - libraryTrackCount;
  const exists = requestedTrackCount > 0 || failedTrackCount > 0;
  if (!exists) return "request";
  const neverRequestedCount = totalTracks - requestedTrackCount - failedTrackCount;
  if (neverRequestedCount > 0) return "requestMissing";
  if (inProgressCount > 0) return "inLibrary";
  const missingCount = totalTracks - libraryTrackCount;
  if (missingCount > 0) return "requestMissing";
  return "inLibrary";
}

export function cardRingFillStyle(libraryTrackCount: number, totalTracks: number): CSSProperties {
  const ratio = totalTracks > 0 ? Math.min(1, libraryTrackCount / totalTracks) : 0;
  return { "--dock-ring-fill": `${Math.round(ratio * 360)}deg` } as CSSProperties;
}

export function unrequestedTracks(tracks: TracklistTrack[]): TracklistTrack[] {
  return tracks.filter((track) => track.status === null || isRetryableStatus(track.status));
}

export function isRemovableTrack(track: TracklistTrack): track is TracklistTrack & { requestId: string } {
  return (
    !!track.requestId &&
    track.status !== null &&
    (track.status === RequestStatus.enum.complete || isRetryableStatus(track.status))
  );
}

export function playableTrackId(track: TracklistTrack): string | null {
  if (track.requestId === null) return null;
  return track.status === RequestStatus.enum.complete ? track.requestId : null;
}

export function detailInitials(name: string): string {
  const words = name
    .trim()
    .split(" ")
    .filter((word) => word.length > 0);
  if (words.length === 0) return "?";
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return words[0].slice(0, 2).toUpperCase();
}

export function formatStat(value: number | null): string {
  if (value === null) return "-";
  if (value < 10000) return value.toLocaleString(i18n.language);
  return new Intl.NumberFormat(i18n.language, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatPlays(value: number | null): string {
  if (value === null) return "-";
  if (value >= PLAYS_MILLION) {
    const millions = Math.floor(value / PLAYS_MILLION);
    return `${millions.toLocaleString(i18n.language)}M`;
  }
  if (value >= PLAYS_HUNDRED_K) {
    const hundredKs = Math.floor(value / PLAYS_HUNDRED_K);
    return `${hundredKs.toLocaleString(i18n.language)}00K+`;
  }
  return formatStat(value);
}

type ArtistDiscography = inferRouterOutputs<AppRouter>["contentDetail"]["artistDiscography"];

export function countAlbumsInLibrary(discography: ArtistDiscography | undefined): number | null {
  if (!discography) return null;
  return discography.groups.reduce(
    (total, group) => total + group.albums.filter((album) => album.libraryTrackCount > 0).length,
    0
  );
}

export function visibleFacts(facts: FactItem[]): FactItem[] {
  return facts.filter((fact) => {
    if (fact.items) return fact.items.length > 0;
    return fact.value !== null && fact.value.trim().length > 0;
  });
}

export function albumTarget(args: {
  id: string;
  name: string;
  artistName: string;
  cover: string | null;
}): DetailTarget {
  return {
    mode: "album",
    id: args.id,
    name: args.name,
    artistName: args.artistName,
    cover: args.cover,
  };
}

export function artistTarget(args: { id: string; name: string; cover: string | null }): DetailTarget {
  return {
    mode: "artist",
    id: args.id,
    name: args.name,
    artistName: args.name,
    cover: args.cover,
  };
}

export function reviewTarget(review: ArtistReview): DetailTarget {
  const side = review.sides[review.current];
  return { ...artistTarget({ id: side.catalogArtistId ?? "", name: side.name, cover: null }), review };
}

export function otherReviewSide(review: ArtistReview): ReviewSide {
  return review.sides[review.current === 0 ? 1 : 0];
}

export function isSameArtistName(left: string, right: string): boolean {
  return left.localeCompare(right, undefined, { sensitivity: "accent" }) === 0;
}

export function playlistTarget(args: { id: string; name: string; cover: string | null }): DetailTarget {
  return {
    mode: "playlist",
    id: args.id,
    name: args.name,
    artistName: args.name,
    cover: args.cover,
    playlistSource: "catalog",
  };
}

export function playlistLibraryTarget(args: { id: string; name: string; cover: string | null }): DetailTarget {
  return {
    mode: "playlist",
    id: args.id,
    name: args.name,
    artistName: args.name,
    cover: args.cover,
    playlistSource: "library",
  };
}

export function failedToLoad(query: { isError: boolean; data: unknown }): boolean {
  return query.isError && query.data === undefined;
}

export function showsInLibraryPill(pathname: string): boolean {
  return pathname === DISCOVER_ROUTE || pathname.startsWith(SEARCH_ROUTE);
}

function catalogArtistId(track: MusicTrack): string | null {
  const id = track.artists[0]?.id;
  return id === undefined || MISSING_CATALOG_IDS.has(id) ? null : id;
}

export function preloadedTrack(track: MusicTrack): TracklistTrack {
  return {
    externalId: track.id,
    title: track.title,
    artist: track.artists[0]?.name || track.artist,
    artistExternalId: catalogArtistId(track),
    durationMs: track.duration_ms,
    trackNumber: track.track_number,
    discNumber: track.disc_number,
    plays: null,
    hasPreview: track.preview_url !== null,
    album: { externalId: track.album.id, name: track.album.name, cover: track.album.images[0]?.url ?? null },
    inLibrary: false,
    requestId: null,
    slskd_request_id: null,
    status: null,
    failureReason: null,
    extra: false,
  };
}

type CatalogContent = MusicTrack[] | MusicPlaylistTrack[] | MusicAlbum[];

function isPlaylistTrackEntry(entry: CatalogContent[number]): entry is MusicPlaylistTrack {
  return "track" in entry && typeof entry.track === "object" && entry.track !== null;
}

export function catalogPlaylistTracks(content: CatalogContent | undefined): TracklistTrack[] {
  if (!content) return [];
  return content.filter(isPlaylistTrackEntry).map((entry) => preloadedTrack(entry.track));
}

export function playlistPreloadedTarget({
  id,
  name,
  cover,
  tracks,
  requestDisabled,
  requestDisabledTooltip,
}: PlaylistPreloadedTargetInput): DetailTarget {
  return {
    mode: "playlist",
    id,
    name,
    artistName: name,
    cover,
    playlistSource: "preloaded",
    preloadedTracks: tracks.map((track) => ({
      ...preloadedTrack(track),
      hasPreview: !MISSING_CATALOG_IDS.has(track.id),
    })),
    requestDisabled,
    requestDisabledTooltip,
  };
}

export function detailTargetFromMusicItem(item: MusicItem): DetailTarget | null {
  if (item.type === "album") {
    return albumTarget({
      id: item.id,
      name: item.name,
      artistName: item.artists[0]?.name || item.artist,
      cover: item.images[0]?.url ?? null,
    });
  }
  if (item.type === "artist") {
    return artistTarget({ id: item.id, name: item.name, cover: item.images[0]?.url ?? null });
  }
  if (item.type === "playlist") {
    return playlistTarget({ id: item.id, name: item.name, cover: item.images[0]?.url ?? null });
  }
  return null;
}

function coverImages(cover: string | null): MusicImage[] {
  return cover ? [{ url: cover, width: null, height: null }] : [];
}

export function albumRequestItem({ id, name, artistName, cover, genres }: AlbumRequestInput): MusicAlbum {
  return {
    type: "album",
    id,
    name,
    artist: artistName,
    artists: artistName ? [{ id: "", name: artistName }] : [],
    images: coverImages(cover),
    release_date: "",
    total_tracks: 0,
    genres: genres ?? [],
    label: null,
    upc: null,
    tracks: [],
  };
}

export function playlistOpenItem(args: {
  id: string;
  name: string;
  cover: string | null;
  totalTracks: number;
}): MusicPlaylist {
  return {
    type: "playlist",
    id: args.id,
    name: args.name,
    description: null,
    images: coverImages(args.cover),
    owner: { id: "", name: "" },
    total_tracks: args.totalTracks,
    tracks: [],
  };
}

export function playlistRequestTracks(tracks: TracklistTrack[]): MusicTrack[] {
  return tracks.map((track) => ({
    type: "track",
    id: track.externalId,
    title: track.title,
    artist: track.artist,
    artists: track.artist ? [{ id: "", name: track.artist }] : [],
    album: {
      id: track.album?.externalId ?? "",
      name: track.album?.name ?? "",
      images: coverImages(track.album?.cover ?? null),
    },
    duration_ms: track.durationMs,
    track_number: track.trackNumber,
    disc_number: track.discNumber,
    isrc: null,
    explicit: false,
    popularity: null,
    preview_url: null,
    images: [],
  }));
}

export function artistRequestItem({ id, name, cover }: ArtistRequestInput): MusicArtist {
  return {
    type: "artist",
    id,
    name,
    images: coverImages(cover),
    genres: [],
    followers: null,
  };
}

export function trackRequestInput(track: TracklistTrack): TrackRequestInput {
  return {
    id: track.externalId,
    title: track.title,
    artistName: track.artist,
    durationMs: track.durationMs,
    trackNumber: track.trackNumber,
    discNumber: track.discNumber,
    isrc: null,
    album: track.album,
  };
}

export function trackRequestItem({
  id,
  title,
  artistName,
  durationMs,
  trackNumber,
  discNumber,
  isrc,
  album,
}: TrackRequestInput): MusicTrack {
  return {
    type: "track",
    id,
    title,
    artist: artistName,
    artists: artistName ? [{ id: "", name: artistName }] : [],
    album: {
      id: album?.externalId ?? "",
      name: album?.name ?? "",
      images: coverImages(album?.cover ?? null),
    },
    duration_ms: durationMs,
    track_number: trackNumber,
    disc_number: discNumber,
    isrc,
    explicit: false,
    popularity: null,
    preview_url: null,
    images: [],
  };
}
