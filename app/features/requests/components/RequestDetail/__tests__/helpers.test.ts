import { ContentType } from "@api/__generated__/types";
import { describe, it, expect } from "vitest";

import { makeRequestWithTracks, makeRequestsTrack } from "../../../__tests__/factories";
import { detailRows, formatDelegatedTo, requestDetailTarget } from "../helpers";

describe("detailRows", () => {
  it("merges the linked songs among the request's own by disc and track, and remembers where each lives", () => {
    const own = [
      makeRequestsTrack({ id: "o2", disc_number: 1, track_number: 2 }),
      makeRequestsTrack({ id: "o3", disc_number: 2, track_number: 1 }),
    ];
    const home = { id: "alb-home", name: "Standard Edition", total_tracks: 10 };
    const held = makeRequestsTrack({ id: "l1", disc_number: 1, track_number: 1 });
    const later = makeRequestsTrack({ id: "l4", disc_number: 2, track_number: 2 });

    const { rows, homes } = detailRows(
      own,
      [
        { ...later, home_album: home },
        { ...held, home_album: home },
      ],
      { id: "req", name: "Deluxe Edition" }
    );

    expect(rows.map((row) => row.id)).toEqual(["l1", "o2", "o3", "l4"]);
    expect(rows[0]).toEqual(held);
    const shown = { id: "alb-home", name: "Standard Edition", songs: null };
    expect(homes).toEqual(
      new Map([
        ["l1", shown],
        ["l4", shown],
      ])
    );
  });

  it("counts the songs of an edition whose name another edition in the detail also carries", () => {
    const sameAsRequest = { id: "alb-12", name: "After Hours (Deluxe) ", total_tracks: 12 };
    const other = { id: "alb-comp", name: "Hits", total_tracks: 20 };

    const { homes } = detailRows(
      [],
      [
        { ...makeRequestsTrack({ id: "l1" }), home_album: sameAsRequest },
        { ...makeRequestsTrack({ id: "l2" }), home_album: other },
      ],
      { id: "req", name: "after hours (deluxe)" }
    );

    expect(homes.get("l1")?.songs).toBe(12);
    expect(homes.get("l2")?.songs).toBeNull();
  });
});

describe("formatDelegatedTo", () => {
  it("title-cases a manager key", () => {
    expect(formatDelegatedTo("lidarr")).toBe("Lidarr");
  });

  it("returns null for null", () => {
    expect(formatDelegatedTo(null)).toBeNull();
  });

  it("returns null for an empty string", () => {
    expect(formatDelegatedTo("")).toBeNull();
  });

  it("returns null for whitespace only", () => {
    expect(formatDelegatedTo("   ")).toBeNull();
  });

  it("trims surrounding whitespace before formatting", () => {
    expect(formatDelegatedTo("  lidarr  ")).toBe("Lidarr");
  });
});

describe("requestDetailTarget", () => {
  it("builds a catalog album target keyed by the provider external_id", () => {
    const request = makeRequestWithTracks({
      contentType: ContentType.enum.album,
      id: "album-row-1",
      external_id: "123456",
      name: "Random Access Memories",
      credited_artist: "Daft Punk",
      album_art: "https://example.com/cover.jpg",
    });

    expect(requestDetailTarget(request)).toEqual({
      mode: "album",
      id: "123456",
      name: "Random Access Memories",
      artistName: "Daft Punk",
      cover: "https://example.com/cover.jpg",
    });
  });

  it("builds a library playlist target keyed by the local row id, not the external_id", () => {
    const request = makeRequestWithTracks({
      contentType: ContentType.enum.playlist,
      id: "playlist-row-1",
      external_id: "local_abc123",
      name: "Summer Mix",
      credited_artist: "alice",
      album_art: null,
    });

    expect(requestDetailTarget(request)).toEqual({
      mode: "playlist",
      id: "playlist-row-1",
      name: "Summer Mix",
      artistName: "Summer Mix",
      cover: null,
      playlistSource: "library",
    });
  });
});
