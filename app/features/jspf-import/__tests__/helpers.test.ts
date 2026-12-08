import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { MusicTrack } from "@api/__generated__/types";
import enLibrary from "@modules/i18n/messages/en/library.json";

import { MAX_FILE_BYTES } from "../constants";
import {
  buildPicks,
  buildSelectionArray,
  fetchTextFromUrl,
  filenameFromUrl,
  formatFromName,
  formatFromUrl,
  foundEntries,
  generateJobId,
  importCounts,
  isFound,
  isKept,
  matchConfidence,
  readFileAsText,
  startingSelection,
  trackEntries,
  trackKey,
} from "../helpers";
import type { CollectionCoverage, ImportPreviewResult, PickedTrack, TrackCoverage } from "../types";

function coverage(overrides: Partial<TrackCoverage> = {}): TrackCoverage {
  return {
    title: "Digital Love",
    artist: "Daft Punk",
    image: null,
    durationMs: 301_000,
    matched: true,
    kept: false,
    method: "isrc",
    alreadyInLibrary: false,
    ...overrides,
  };
}

function collection(tracks: TrackCoverage[], overrides: Partial<CollectionCoverage> = {}): CollectionCoverage {
  return {
    name: "Playlist",
    type: "playlist",
    total: tracks.length,
    matched: tracks.filter((track) => track.matched).length,
    unmatched: tracks.filter((track) => !track.matched).length,
    alreadyInLibrary: tracks.filter((track) => track.alreadyInLibrary).length,
    tracks,
    ...overrides,
  };
}

function preview(collections: CollectionCoverage[]): ImportPreviewResult {
  return { collections };
}

describe("reading the format off a name", () => {
  it("recognises each playlist format the importer takes", () => {
    expect(formatFromName("mix.jspf")).toBe("jspf");
    expect(formatFromName("mix.xspf")).toBe("xspf");
    expect(formatFromName("mix.csv")).toBe("csv");
  });

  it("ignores the case the extension was written in", () => {
    expect(formatFromName("MIX.JSPF")).toBe("jspf");
  });

  it("refuses a file it cannot parse", () => {
    expect(formatFromName("mix.m3u")).toBeNull();
    expect(formatFromName("mix")).toBeNull();
  });
});

describe("reading the format off a URL", () => {
  it("reads the extension out of the path, ignoring the query", () => {
    expect(formatFromUrl("https://example.com/lists/mix.jspf?token=abc")).toBe("jspf");
  });

  it("refuses a URL whose path names no format", () => {
    expect(formatFromUrl("https://example.com/lists/mix")).toBeNull();
  });

  it("refuses something that is not a URL at all", () => {
    expect(formatFromUrl("not a url")).toBeNull();
  });
});

describe("naming the import after its URL", () => {
  it("takes the last path segment as the name", () => {
    expect(filenameFromUrl("https://example.com/lists/summer.jspf")).toBe("summer.jspf");
  });

  it("falls back to a generic name when the path names nothing", () => {
    expect(filenameFromUrl("https://example.com/")).toBe("playlist");
  });

  it("falls back to a generic name for something that is not a URL", () => {
    expect(filenameFromUrl("not a url")).toBe("playlist");
  });
});

describe("generateJobId", () => {
  it("gives every import its own id", () => {
    expect(generateJobId()).not.toBe(generateJobId());
  });
});

describe("reading the file the listener chose", () => {
  it("reads a file the importer can hold in memory", async () => {
    const file = new File(["<playlist/>"], "mix.xspf");
    Object.defineProperty(file, "text", { value: () => Promise.resolve("<playlist/>") });

    await expect(readFileAsText(file)).resolves.toBe("<playlist/>");
  });

  it("refuses a file too large to hold, naming the limit to the listener", async () => {
    const file = new File(["x"], "mix.jspf");
    Object.defineProperty(file, "size", { value: MAX_FILE_BYTES + 1 });
    Object.defineProperty(file, "text", { value: () => Promise.resolve("x") });

    await expect(readFileAsText(file)).rejects.toThrow(enLibrary.jspfImport.errors.fileTooLarge);
  });
});

describe("fetching the playlist behind a URL", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the body the server sent", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 200 }))
    );

    await expect(fetchTextFromUrl("https://example.com/mix.jspf")).resolves.toBe("{}");
  });

  it("names the status when the server refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 404 }))
    );

    await expect(fetchTextFromUrl("https://example.com/mix.jspf")).rejects.toThrow("404");
  });
});

describe("matchConfidence", () => {
  it("calls a track nothing matched it at all", () => {
    expect(matchConfidence("unmatched")).toBeNull();
  });

  it("calls a fuzzy search an approximation, since the listener may want to check it", () => {
    expect(matchConfidence("smart-search")).toBe("approx");
  });

  it("calls an identifier match exact", () => {
    expect(matchConfidence("isrc")).toBe("exact");
  });
});

const PICKED = {
  id: "deezer:9",
  title: "Picked Song",
  artist: "Someone",
  duration_ms: 1000,
  images: [],
  album: { images: [] },
} as unknown as MusicTrack;

function entriesOf(tracks: TrackCoverage[], picks = new Map<string, PickedTrack>()) {
  return trackEntries(preview([collection(tracks)]), picks);
}

describe("foundEntries", () => {
  it("leaves the songs nobody found out, and puts what needs a look first and what is held last", () => {
    const entries = entriesOf([
      coverage({ title: "settled", alreadyInLibrary: true }),
      coverage({ title: "will download" }),
      coverage({ title: "needs a look", method: "smart-search" }),
      coverage({ title: "no match", matched: false, method: "unmatched" }),
    ]);

    expect(foundEntries(entries, "").map((entry) => entry.track.title)).toEqual([
      "needs a look",
      "will download",
      "settled",
    ]);
  });

  it("brings a song the listener picked into the found list, keeping its place in the file", () => {
    const picks = new Map([[trackKey(0, 1), { collection: 0, track: 1, song: PICKED }]]);
    const entries = entriesOf([coverage({ title: "a" }), coverage({ title: "lost", matched: false })], picks);

    const found = foundEntries(entries, "");
    expect(found.map((entry) => entry.index)).toEqual([1, 0]);
    expect(found[0].picked).toBe(PICKED);
  });

  it("filters on the title and on the artist, ignoring case and padding", () => {
    const entries = entriesOf([
      coverage({ title: "Digital Love" }),
      coverage({ title: "Windowlicker", artist: "Aphex Twin" }),
    ]);

    expect(foundEntries(entries, "  APHEX ").map((entry) => entry.track.title)).toEqual(["Windowlicker"]);
    expect(foundEntries(entries, "   ")).toHaveLength(2);
  });
});

describe("importCounts", () => {
  it("counts the chosen songs to download, the chosen ones already held, and every song not found", () => {
    const entries = entriesOf([
      coverage({ alreadyInLibrary: true }),
      coverage(),
      coverage(),
      coverage({ matched: false }),
    ]);
    const selected = new Set([trackKey(0, 0), trackKey(0, 1)]);

    expect(importCounts(entries, selected)).toEqual({ downloads: 1, held: 1, notFound: 1 });
  });

  it("counts a picked song as a download, not as not found", () => {
    const picks = new Map([[trackKey(0, 0), { collection: 0, track: 0, song: PICKED }]]);
    const entries = entriesOf([coverage({ matched: false })], picks);

    expect(importCounts(entries, new Set([trackKey(0, 0)]))).toEqual({ downloads: 1, held: 0, notFound: 0 });
  });
});

describe("the selection", () => {
  const twoCollections = preview([
    collection([coverage({ title: "a" }), coverage({ title: "b" })]),
    collection([coverage({ title: "c" })]),
  ]);

  it("keys a track by the playlist it belongs to as well as its place in it", () => {
    expect(trackKey(1, 2)).toBe("1:2");
  });

  it("lists the chosen tracks per playlist, in the shape the commit takes", () => {
    const selected = new Set([trackKey(0, 1), trackKey(1, 0)]);

    expect(buildSelectionArray(twoCollections, selected)).toEqual([[1], [0]]);
  });

  it("leaves a playlist nothing was chosen from as an empty list, not a missing one", () => {
    expect(buildSelectionArray(twoCollections, new Set([trackKey(0, 0)]))).toEqual([[0], []]);
  });

  it("starts with every matched song chosen and none of the missing ones", () => {
    const mixed = preview([collection([coverage(), coverage({ matched: false })]), collection([coverage()])]);

    expect([...startingSelection(mixed)]).toEqual([trackKey(0, 0), trackKey(1, 0)]);
  });

  it("starts with a song the playlist keeps without the catalog chosen too", () => {
    const mixed = preview([
      collection([coverage({ matched: false, kept: true }), coverage({ matched: false, kept: false })]),
    ]);

    expect([...startingSelection(mixed)]).toEqual([trackKey(0, 0)]);
  });

  it("counts a kept song as a download while it stays chosen, and as nothing once it is left out", () => {
    const entries = entriesOf([
      coverage({ title: "kept", matched: false, kept: true }),
      coverage({ title: "kept and held", matched: false, kept: true, alreadyInLibrary: true }),
      coverage({ title: "lost", matched: false, kept: false }),
    ]);

    expect(importCounts(entries, new Set([trackKey(0, 0), trackKey(0, 1)]))).toEqual({
      downloads: 1,
      held: 1,
      notFound: 1,
    });
    expect(importCounts(entries, new Set())).toEqual({ downloads: 0, held: 0, notFound: 1 });
  });

  it("tells a kept song from a found one and from one that stays out", () => {
    const [kept, lost, found] = entriesOf([
      coverage({ matched: false, kept: true }),
      coverage({ matched: false, kept: false }),
      coverage(),
    ]);
    const [picked] = entriesOf(
      [coverage({ matched: false, kept: true })],
      new Map([[trackKey(0, 0), { collection: 0, track: 0, song: PICKED }]])
    );

    expect([kept, lost, found, picked].map(isKept)).toEqual([true, false, false, false]);
    expect([kept, lost, found, picked].map(isFound)).toEqual([false, false, true, true]);
  });

  it("sends a pick only while its song stays chosen", () => {
    const picks = new Map([
      [trackKey(0, 1), { collection: 0, track: 1, song: PICKED }],
      [trackKey(1, 0), { collection: 1, track: 0, song: PICKED }],
    ]);

    expect(buildPicks(picks, new Set([trackKey(0, 1)]))).toEqual([{ collection: 0, track: 1, externalId: "deezer:9" }]);
  });
});
