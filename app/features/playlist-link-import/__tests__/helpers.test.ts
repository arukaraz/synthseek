import { describe, expect, it } from "vitest";

import type { LibrarySourceDescription } from "@hooks/api/queries/library-source/types";

import { coverTiles, importsByLinkOnly, listedDurationMs, readInFull, syncChanged, trackLength } from "../helpers";
import type { PlaylistPreview, PreviewTrack } from "../types";

function source(capabilities: Partial<LibrarySourceDescription["capabilities"]>): LibrarySourceDescription {
  return {
    provider: "youtube",
    name: "YouTube",
    configured: true,
    connected: false,
    pending: false,
    needsReconnect: false,
    externalUsername: null,
    capabilities: {
      connect: "none",
      itemTypes: ["playlist"],
      watch: { playlists: false, savedAlbums: false },
      streamsAudio: false,
      playlistLinks: { accepted: true, needsConnection: false },
      ...capabilities,
    },
  };
}

function track(overrides: Partial<PreviewTrack> = {}): PreviewTrack {
  return {
    title: "Song",
    byline: "Channel",
    durationMs: 132_000,
    image: "https://i.ytimg.com/vi/a/mqdefault.jpg",
    ...overrides,
  };
}

function preview(
  overrides: Partial<PlaylistPreview> = {},
  item: Partial<PlaylistPreview["item"]> = {}
): PlaylistPreview {
  return {
    item: {
      id: "PL1",
      type: "playlist",
      name: "Classic Punk",
      subtitle: "Curator",
      image: null,
      totalTracks: 2,
      externalUrl: "https://www.youtube.com/playlist?list=PL1",
      imported: false,
      syncEnabled: false,
      lastSyncedAt: null,
      localId: null,
      contentsWithheld: false,
      ...item,
    },
    tracks: [track(), track()],
    unavailable: 0,
    unread: 0,
    ...overrides,
  };
}

describe("importsByLinkOnly", () => {
  it("holds for a source with nothing to connect that takes playlist links", () => {
    expect(importsByLinkOnly(source({}))).toBe(true);
  });

  it("does not hold for a source that takes links and also connects an account", () => {
    expect(importsByLinkOnly(source({ connect: "oauth" }))).toBe(false);
    expect(importsByLinkOnly(source({ connect: "account" }))).toBe(false);
  });

  it("does not hold for a source with nothing to connect that takes no links", () => {
    expect(importsByLinkOnly(source({ playlistLinks: { accepted: false, needsConnection: false } }))).toBe(false);
  });
});

describe("coverTiles", () => {
  it("takes the first four thumbnails for a mosaic", () => {
    const tracks = ["a", "b", "c", "d", "e"].map((id) =>
      track({ image: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` })
    );
    expect(coverTiles(tracks)).toEqual(tracks.slice(0, 4).map((entry) => entry.image));
  });

  it("skips a song with no thumbnail when filling the mosaic", () => {
    const tracks = [track({ image: null }), ...["a", "b", "c", "d"].map((id) => track({ image: `https://x/${id}` }))];
    expect(coverTiles(tracks)).toEqual(["https://x/a", "https://x/b", "https://x/c", "https://x/d"]);
  });

  it("falls back to one thumbnail when fewer than four songs have one", () => {
    const tracks = [track({ image: "https://x/a" }), track({ image: "https://x/b" }), track({ image: null })];
    expect(coverTiles(tracks)).toEqual(["https://x/a"]);
  });

  it("has no tile when no song has a thumbnail", () => {
    expect(coverTiles([track({ image: null })])).toEqual([]);
  });
});

describe("listedDurationMs", () => {
  it("adds up the songs it lists", () => {
    expect(listedDurationMs([track({ durationMs: 60_000 }), track({ durationMs: 90_500 })])).toBe(150_500);
    expect(listedDurationMs([])).toBe(0);
  });
});

describe("trackLength", () => {
  it("writes minutes and seconds under an hour", () => {
    expect(trackLength(132_000)).toBe("2:12");
    expect(trackLength(3_599_000)).toBe("59:59");
  });

  it("writes hours, minutes and seconds from an hour up", () => {
    expect(trackLength(3_600_000)).toBe("1:00:00");
    expect(trackLength(3_725_000)).toBe("1:02:05");
  });

  it("writes nothing for a song whose length is unknown", () => {
    expect(trackLength(0)).toBe("");
  });
});

describe("readInFull", () => {
  it("holds only when no song was left unread", () => {
    expect(readInFull(preview())).toBe(true);
    expect(readInFull(preview({ unread: 1 }))).toBe(false);
  });
});

describe("syncChanged", () => {
  it("holds for an imported playlist whose sync choice differs from the saved one", () => {
    expect(syncChanged(preview({}, { imported: true, syncEnabled: false }), true)).toBe(true);
    expect(syncChanged(preview({}, { imported: true, syncEnabled: true }), false)).toBe(true);
  });

  it("does not hold while the choice matches, or for a playlist not imported yet", () => {
    expect(syncChanged(preview({}, { imported: true, syncEnabled: true }), true)).toBe(false);
    expect(syncChanged(preview({}, { imported: false, syncEnabled: false }), true)).toBe(false);
  });
});
