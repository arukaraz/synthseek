import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import {
  ContentType,
  type PublicUser,
  RequestStatus,
  type RequestWithTracks,
  Role,
  type TrackRequest,
} from "@api/__generated__/types";

import { useRequestActions } from "../useRequestActions";

function useRequestActionsFor(request: RequestWithTracks) {
  return useRequestActions(request, request.tracks);
}

const idleMutation = { mutate: vi.fn(), isPending: false };

vi.mock("@hooks/api", () => ({
  useRetryAlbum: () => idleMutation,
  useRetryPlaylist: () => idleMutation,
  useSyncPlaylistTo: () => idleMutation,
  useDeleteAlbum: () => idleMutation,
  useDeletePlaylist: () => idleMutation,
  useCancelAlbum: () => idleMutation,
  useCancelPlaylist: () => idleMutation,
  usePauseAlbum: () => idleMutation,
  usePausePlaylist: () => idleMutation,
  useResumeAlbum: () => idleMutation,
  useResumePlaylist: () => idleMutation,
  usePrioritizeAlbum: () => idleMutation,
  usePrioritizePlaylist: () => idleMutation,
  useApproveTracks: () => idleMutation,
  useRejectTracks: () => idleMutation,
}));

vi.mock("@hooks/api/mutations/library-source/useSyncPlaylistFromSource", () => ({
  useSyncPlaylistFromSource: () => idleMutation,
}));

vi.mock("@hooks/api/queries/portability/useExportCollection", () => ({
  useExportCollection: () => ({ exportCollection: vi.fn() }),
}));

let currentUser: PublicUser | null = null;

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ currentUser }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const ownerId = "user-1";

const owner: PublicUser = {
  id: ownerId,
  email: "owner@example.com",
  username: "owner",
  avatar_url: null,
  role: Role.enum.member,
  language: "en",
  plex_username: null,
  plexLinked: false,
  hasPassword: true,
  created_at: new Date(),
};

function makeTrack(overrides: Partial<TrackRequest> = {}): TrackRequest {
  return {
    id: "track-1",
    slskd_request_id: "slskd-1",
    external_id: "ext-track-1",
    user_id: ownerId,
    title: "A Song",
    artist: "An Artist",
    request_type: ContentType.enum.track,
    isrc: null,
    track_number: 1,
    disc_number: 1,
    duration_ms: 180000,
    status: RequestStatus.enum.queued,
    progress: 0,
    priority: 0,
    bitrate: 320,
    format: "mp3",
    format_matching: "flexible",
    bitrate_matching: "flexible",
    album_id: "album-1",
    error: null,
    explicit: false,
    source: "deezer",
    failure_reason: null,
    downloaded_file: null,
    retry_count: 0,
    refused_retry_count: 0,
    next_retry_at: null,
    watch_enabled: true,
    source_peer: null,
    upgrade: false,
    created_at: new Date(),
    completed_at: null,
    updated_at: new Date(),
    ...overrides,
  };
}

function makePlaylist(overrides: Partial<RequestWithTracks> = {}): RequestWithTracks {
  return {
    id: "req-1",
    external_id: "ext-1",
    name: "My Playlist",
    artist: "Various",
    album_art: null,
    user_id: ownerId,
    release_date: "2024-01-01",
    total_tracks: 10,
    completed_tracks: 10,
    status: RequestStatus.enum.complete,
    genres: null,
    upc: null,
    delegated_to: null,
    source_provider: "deezer",
    source_id: null,
    auto_imported: false,
    created_at: new Date(),
    updated_at: new Date(),
    tracks: [],
    contentType: ContentType.enum.playlist,
    plex_playlist_id: "plex-123",
    requestedBy: owner,
    ...overrides,
  };
}

describe("useRequestActions canSyncTo", () => {
  it("hands the menu the server the playlist came from, so it is not offered as a destination", () => {
    currentUser = owner;
    const request = makePlaylist({ status: RequestStatus.enum.complete, source_provider: "navidrome" });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.syncExcludeServer).toBe("navidrome");
  });

  it("stays available for a resolved playlist that was already synced to Plex", () => {
    currentUser = owner;
    const request = makePlaylist({ status: RequestStatus.enum.complete, plex_playlist_id: "plex-123" });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canSyncTo).toBe(true);
  });

  it("is available for a partially complete playlist already synced to Plex", () => {
    currentUser = owner;
    const request = makePlaylist({
      status: RequestStatus.enum.partially_complete,
      plex_playlist_id: "plex-123",
    });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canSyncTo).toBe(true);
  });

  it("is unavailable while the playlist is still processing", () => {
    currentUser = owner;
    const request = makePlaylist({ status: RequestStatus.enum.downloading, plex_playlist_id: null });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canSyncTo).toBe(false);
  });

  it("is unavailable for an album", () => {
    currentUser = owner;
    const request = makePlaylist({ contentType: ContentType.enum.album });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canSyncTo).toBe(false);
  });
});

describe("useRequestActions syncSourceName", () => {
  it.each([
    ["spotify", "Spotify"],
    ["plex", "Plex"],
    ["navidrome", "Navidrome"],
    ["jellyfin", "Jellyfin"],
  ])("names %s for a playlist imported from it", (sourceProvider, name) => {
    currentUser = owner;
    const request = makePlaylist({ source_provider: sourceProvider });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.syncSourceName).toBe(name);
  });

  it.each([["jspf"], ["deezer"], [null]])("offers no source sync for a playlist whose origin is %s", (origin) => {
    currentUser = owner;
    const request = makePlaylist({ source_provider: origin });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.syncSourceName).toBeNull();
  });

  it("offers no source sync to a user who cannot manage the playlist", () => {
    currentUser = null;
    const request = makePlaylist({ source_provider: "navidrome" });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.syncSourceName).toBeNull();
  });

  it("offers no source sync for an album", () => {
    currentUser = owner;
    const request = makePlaylist({ contentType: ContentType.enum.album, source_provider: "spotify" });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.syncSourceName).toBeNull();
  });
});

describe("useRequestActions pause and resume", () => {
  it("offers resume and not pause for a paused group", () => {
    currentUser = owner;
    const request = makePlaylist({ status: RequestStatus.enum.paused });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.isPaused).toBe(true);
    expect(result.current.canResume).toBe(true);
    expect(result.current.canPause).toBe(false);
  });

  it("offers pause and not resume for an active group", () => {
    currentUser = owner;
    const request = makePlaylist({ status: RequestStatus.enum.downloading });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.isPaused).toBe(false);
    expect(result.current.canPause).toBe(true);
    expect(result.current.canResume).toBe(false);
  });

  it("does not offer pause for a complete group", () => {
    currentUser = owner;
    const request = makePlaylist({ status: RequestStatus.enum.complete });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canPause).toBe(false);
    expect(result.current.canResume).toBe(false);
  });

  it("does not offer retry failed for a paused group", () => {
    currentUser = owner;
    const request = makePlaylist({ status: RequestStatus.enum.paused });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canRetry).toBe(false);
    expect(result.current.canResume).toBe(true);
  });

  it("does not offer retry when the group is partially complete but nothing actually failed", () => {
    currentUser = owner;
    const request = makePlaylist({
      status: RequestStatus.enum.partially_complete,
      tracks: [makeTrack({ status: RequestStatus.enum.complete })],
    });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canRetry).toBe(false);
    expect(result.current.failedTrackCount).toBe(0);
    expect(result.current.canRequeueCancelled).toBe(false);
  });

  it("counts failed and cancelled tracks apart, offering a retry for one and a new request for the other", () => {
    currentUser = owner;
    const request = makePlaylist({
      status: RequestStatus.enum.partially_complete,
      tracks: [
        makeTrack({ id: "t1", status: RequestStatus.enum.complete }),
        makeTrack({ id: "t2", status: RequestStatus.enum.failed }),
        makeTrack({ id: "t3", status: RequestStatus.enum.cancelled }),
      ],
    });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canRetry).toBe(true);
    expect(result.current.failedTrackCount).toBe(1);
    expect(result.current.canRequeueCancelled).toBe(true);
    expect(result.current.cancelledTrackCount).toBe(1);
  });

  it("offers no new request for cancelled tracks to a user who cannot manage the request", () => {
    currentUser = { ...owner, id: "someone-else" };
    const request = makePlaylist({ tracks: [makeTrack({ status: RequestStatus.enum.cancelled })] });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canRequeueCancelled).toBe(false);
    expect(result.current.cancelledTrackCount).toBe(1);
  });

  it("offers to request the rest only for an album that holds more than was asked for", () => {
    currentUser = owner;
    const album = makePlaylist({
      contentType: ContentType.enum.album,
      total_tracks: 14,
      requested_tracks: 6,
      tracks: [makeTrack({ status: RequestStatus.enum.complete })],
    });

    const { result } = renderHook(() => useRequestActionsFor(album));

    expect(result.current.canRequestMissing).toBe(true);
    expect(result.current.missingTrackCount).toBe(8);
  });

  it("does not offer to request the rest when the whole album was asked for", () => {
    currentUser = owner;
    const album = makePlaylist({
      contentType: ContentType.enum.album,
      total_tracks: 14,
      requested_tracks: 14,
      tracks: [makeTrack({ status: RequestStatus.enum.complete })],
    });

    const { result } = renderHook(() => useRequestActionsFor(album));

    expect(result.current.canRequestMissing).toBe(false);
  });

  it("does not count a song kept off the album's list as one of the songs asked for", () => {
    currentUser = owner;
    const album = makePlaylist({
      contentType: ContentType.enum.album,
      total_tracks: 14,
      requested_tracks: 14,
      tracks: [
        makeTrack({ id: "on-the-list", status: RequestStatus.enum.complete }),
        makeTrack({ id: "off-the-list", status: RequestStatus.enum.complete, outside_tracklist: true }),
      ],
    });

    const { result } = renderHook(() => useRequestActionsFor(album));

    expect(result.current.canRequestMissing).toBe(true);
    expect(result.current.missingTrackCount).toBe(1);
  });

  it("hides pause and resume for a user who cannot manage the request", () => {
    currentUser = null;
    const request = makePlaylist({ status: RequestStatus.enum.paused });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canPause).toBe(false);
    expect(result.current.canResume).toBe(false);
  });
});

describe("useRequestActions canPrioritize", () => {
  it("is available when at least one track is queued with no priority", () => {
    currentUser = owner;
    const request = makePlaylist({
      status: RequestStatus.enum.downloading,
      tracks: [
        makeTrack({ id: "t1", status: RequestStatus.enum.complete, priority: 0 }),
        makeTrack({ id: "t2", status: RequestStatus.enum.queued, priority: 0 }),
      ],
    });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canPrioritize).toBe(true);
  });

  it("is unavailable when every queued track is already prioritized", () => {
    currentUser = owner;
    const request = makePlaylist({
      status: RequestStatus.enum.downloading,
      tracks: [makeTrack({ id: "t1", status: RequestStatus.enum.queued, priority: 1 })],
    });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canPrioritize).toBe(false);
  });

  it("is unavailable when no track is queued", () => {
    currentUser = owner;
    const request = makePlaylist({
      status: RequestStatus.enum.downloading,
      tracks: [makeTrack({ id: "t1", status: RequestStatus.enum.downloading, priority: 0 })],
    });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canPrioritize).toBe(false);
  });

  it("is unavailable for a user who cannot manage the request", () => {
    currentUser = null;
    const request = makePlaylist({
      status: RequestStatus.enum.downloading,
      tracks: [makeTrack({ id: "t1", status: RequestStatus.enum.queued, priority: 0 })],
    });

    const { result } = renderHook(() => useRequestActionsFor(request));

    expect(result.current.canPrioritize).toBe(false);
  });
});
