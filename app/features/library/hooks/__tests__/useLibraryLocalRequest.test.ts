import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RequestStatus } from "@api/__generated__/types";
import type { LibraryTrackItem } from "@hooks/api/queries/library/types";

import { useLibraryLocalRequest } from "../useLibraryLocalRequest";

function makeTrack(id: string): LibraryTrackItem {
  return {
    id,
    external_id: `local:${id}`,
    title: `Track ${id}`,
    artist: "Artist",
    status: RequestStatus.enum.complete,
    source: "audio file",
    local: true,
    tagsEditable: true,
    format: "flac",
    request_type: "track",
    bitrate: 0,
    file_bitrate: null,
    file_format: null,
    playable: true,
    sources: [],
    duration_ms: 200000,
    track_number: 1,
    disc_number: 1,
    explicit: false,
    album_id: "album-1",
    albumName: "",
    albumArt: null,
    genres: [],
    playlistIds: [],
    replayGain: { trackGain: null, albumGain: null, trackPeak: null, albumPeak: null },
    libraryPath: null,
    created_at: new Date("2024-01-01T00:00:00.000Z"),
    completed_at: null,
  };
}

describe("useLibraryLocalRequest", () => {
  it("starts with no dialog asked for", () => {
    const { result } = renderHook(() => useLibraryLocalRequest());

    expect(result.current.flowProps.request).toBeNull();
  });

  it("asks for the catalog search of the track it was opened on", () => {
    const track = makeTrack("a");
    const { result } = renderHook(() => useLibraryLocalRequest());

    act(() => result.current.actions.openFind(track));

    expect(result.current.flowProps.request).toEqual({ kind: "find", item: track });
  });

  it("asks for the tag editor of the track it was opened on", () => {
    const track = makeTrack("b");
    const { result } = renderHook(() => useLibraryLocalRequest());

    act(() => result.current.actions.openTags(track));

    expect(result.current.flowProps.request).toEqual({ kind: "tags", item: track });
  });

  it("replaces one request with the next and forgets it on close", () => {
    const first = makeTrack("a");
    const second = makeTrack("b");
    const { result } = renderHook(() => useLibraryLocalRequest());

    act(() => result.current.actions.openFind(first));
    act(() => result.current.actions.openTags(second));
    expect(result.current.flowProps.request).toEqual({ kind: "tags", item: second });

    act(() => result.current.flowProps.onClose());
    expect(result.current.flowProps.request).toBeNull();
  });

  it("keeps the same openers across renders", () => {
    const { result, rerender } = renderHook(() => useLibraryLocalRequest());
    const before = result.current.actions;

    act(() => result.current.actions.openFind(makeTrack("a")));
    rerender();

    expect(result.current.actions).toBe(before);
  });
});
