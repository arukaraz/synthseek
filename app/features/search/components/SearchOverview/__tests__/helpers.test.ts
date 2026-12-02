import type { TFunction } from "i18next";
import { describe, expect, it, vi } from "vitest";

import { createMusicAlbum, createMusicArtist, createMusicPlaylist, createMusicTrack } from "@test/factories";

import { hasAnyResult, topCoverOf, topItemOf, topLineOf, withoutTop } from "../helpers";

const results = {
  tracks: { items: [createMusicTrack({ id: "1" })], total: 1, limit: 5, offset: 0 },
  artists: { items: [createMusicArtist({ id: "1" })], total: 1, limit: 5, offset: 0 },
};

describe("topItemOf", () => {
  it("finds the referenced item by type and id, not by id alone", () => {
    expect(topItemOf(results, { type: "artist", id: "1", exact: false })?.type).toBe("artist");
    expect(topItemOf(results, { type: "track", id: "1", exact: false })?.type).toBe("track");
  });

  it("returns null when there is no reference or the item is missing", () => {
    expect(topItemOf(results, null)).toBeNull();
    expect(topItemOf(results, { type: "album", id: "1", exact: false })).toBeNull();
  });
});

describe("withoutTop", () => {
  it("removes only the item of the same type and id", () => {
    const top = createMusicArtist({ id: "1" });
    const tracks = [createMusicTrack({ id: "1" }), createMusicTrack({ id: "2" })];

    expect(withoutTop(tracks, top)).toHaveLength(2);
    expect(withoutTop([top, createMusicArtist({ id: "2" })], top).map((item) => item.id)).toEqual(["2"]);
  });

  it("keeps everything when there is no top result", () => {
    expect(withoutTop([createMusicTrack()], null)).toHaveLength(1);
  });
});

describe("hasAnyResult", () => {
  it("is false when every section is empty or missing", () => {
    expect(hasAnyResult({})).toBe(false);
    expect(hasAnyResult({ albums: { items: [], total: 0, limit: 5, offset: 0 } })).toBe(false);
  });

  it("is true when any section has an item", () => {
    expect(hasAnyResult(results)).toBe(true);
  });
});

describe("topCoverOf", () => {
  it("prefers the album cover of a track", () => {
    const track = createMusicTrack({
      album: { id: "a", name: "A", images: [{ url: "album.jpg", width: null, height: null }] },
      images: [{ url: "track.jpg", width: null, height: null }],
    });

    expect(topCoverOf(track)).toBe("album.jpg");
  });

  it("returns null when there is no image", () => {
    expect(topCoverOf(createMusicPlaylist({ images: [] }))).toBeNull();
  });
});

describe("topLineOf", () => {
  const t = vi.fn((key: string) => key) as unknown as TFunction<"search">;

  it("joins the artist and album of a track", () => {
    const track = createMusicTrack({ artist: "Radiohead", album: { id: "a", name: "OK Computer", images: [] } });

    expect(topLineOf(track, t)).toBe("Radiohead · OK Computer");
  });

  it("joins the artist and year of an album", () => {
    expect(topLineOf(createMusicAlbum({ artist: "Radiohead", release_date: "1997-05-21" }), t)).toBe(
      "Radiohead · 1997"
    );
  });

  it("shortens an artist's follower count", () => {
    const counted = vi.fn((key: string, vars?: { value?: string }) => `${key}:${vars?.value ?? ""}`);

    expect(topLineOf(createMusicArtist({ followers: 4133730 }), counted as unknown as TFunction<"search">)).toBe(
      "browser.followers:4.1M"
    );
  });

  it("leaves the line empty for an artist with no follower count", () => {
    expect(topLineOf(createMusicArtist({ followers: null }), t)).toBe("");
  });
});
