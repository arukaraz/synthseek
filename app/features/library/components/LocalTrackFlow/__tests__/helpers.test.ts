import { describe, expect, it, vi } from "vitest";

import type {
  LibraryTrackItem,
  LocalLinkPreview,
  LocalSongCopy,
  LocalSongFacts,
} from "@hooks/api/queries/library/types";

import { copyRows, defaultLocalQuery, factRows, isLengthMismatch, joinChoiceOf, localMenuActions } from "../helpers";

function track(overrides?: Partial<LibraryTrackItem>): LibraryTrackItem {
  return {
    id: "trk-1",
    external_id: "local:1",
    title: "Por Qué No",
    artist: "Marea Alta",
    status: "complete",
    source: "audio file",
    local: true,
    tagsEditable: true,
    format: "mp3",
    request_type: "track",
    bitrate: 320,
    file_bitrate: 192,
    file_format: "mp3",
    playable: true,
    sources: [],
    duration_ms: 234000,
    track_number: 0,
    disc_number: 1,
    explicit: false,
    album_id: "alb-1",
    albumName: "",
    albumArt: null,
    genres: [],
    playlistIds: [],
    replayGain: { trackGain: null, albumGain: null, trackPeak: null, albumPeak: null },
    libraryPath: { id: "music", label: "Music" },
    created_at: new Date("2026-12-01T00:00:00.000Z"),
    completed_at: null,
    ...overrides,
  };
}

function facts(overrides?: Partial<LocalSongFacts>): LocalSongFacts {
  return {
    title: "Song",
    artist: "Artist",
    album: "",
    trackNumber: null,
    year: null,
    genre: "",
    cover: false,
    ...overrides,
  };
}

const FACT_LABELS = { inFile: "in the file", fromCatalog: "from the catalog" };

const COPY_LABELS = { lossless: "Lossless", noFile: "No file yet", kbps: (kbps: number) => `${kbps} kbps` };

function copy(overrides?: Partial<LocalSongCopy>): LocalSongCopy {
  return { format: "mp3", bitrateKbps: 192, durationMs: 210000, ...overrides };
}

function preview(overrides?: Partial<LocalLinkPreview>): LocalLinkPreview {
  return {
    song: {
      trackId: "100",
      title: "Song",
      artist: "Artist",
      albumName: "Album",
      image: null,
      durationSeconds: 210,
      hasPreview: true,
      fit: "same",
    },
    now: facts(),
    after: facts(),
    own: copy(),
    existing: { trackId: "trk-2", busy: false, copy: copy({ format: "flac" }) },
    ...overrides,
  };
}

describe("localMenuActions", () => {
  const actions = { openFind: vi.fn(), openTags: vi.fn() };

  it("adds nothing for a song the catalog knows, whoever asks", () => {
    expect(localMenuActions(track({ local: false }), actions, true)).toEqual([]);
  });

  it.each([
    ["a member on an editable song", true, false, ["find"]],
    ["a trusted member on a song whose tags are fixed", false, true, ["find"]],
    ["a trusted member on an editable song", true, true, ["find", "tags"]],
  ])("gives %s the right items", (_label, tagsEditable, canEditTags, keys) => {
    const menu = localMenuActions(track({ tagsEditable }), actions, canEditTags);

    expect(menu.map((action) => action.key)).toEqual(keys);
  });

  it("opens each dialog for the song the menu belongs to", () => {
    const item = track();
    const [find, tags] = localMenuActions(item, actions, true);

    find.onSelect();
    tags.onSelect();

    expect(actions.openFind).toHaveBeenCalledWith(item);
    expect(actions.openTags).toHaveBeenCalledWith(item);
  });
});

describe("isLengthMismatch", () => {
  it("warns before a link to a song whose length or version is not the file's", () => {
    expect(isLengthMismatch("different_length")).toBe(true);
    expect(isLengthMismatch("different_version")).toBe(true);
  });

  it("stays quiet for the same song and for a file whose length is not known", () => {
    expect(isLengthMismatch("same")).toBe(false);
    expect(isLengthMismatch(null)).toBe(false);
  });
});

describe("defaultLocalQuery", () => {
  it.each([
    ["Marea Alta", "Por Qué No", "Marea Alta Por Qué No"],
    ["Sol Baena", "Tren de Medianoche (Demo)", "Sol Baena Tren de Medianoche"],
    ["Los (Otros) Vecinos", "Uno (feat. Ana (Live)) Dos", "Los Vecinos Uno Dos"],
    ["Artist", "Close) only", "Artist Close only"],
  ])("searches %s, %s as %s", (artist, title, expected) => {
    expect(defaultLocalQuery({ artist, title })).toBe(expected);
  });
});

describe("factRows", () => {
  it("lays every fact side by side, with a missing number as empty text", () => {
    const rows = factRows(
      facts({ title: "Demo", artist: "Ana", album: "", trackNumber: null, year: null, genre: "", cover: true }),
      facts({
        title: "Demo (Remaster)",
        artist: "Ana",
        album: "Humo",
        trackNumber: 7,
        year: 2019,
        genre: "Rock",
        cover: true,
      }),
      FACT_LABELS
    );

    expect(rows).toEqual([
      { key: "title", now: "Demo", after: "Demo (Remaster)" },
      { key: "artist", now: "Ana", after: "Ana" },
      { key: "album", now: "", after: "Humo" },
      { key: "track", now: "", after: "7" },
      { key: "year", now: "", after: "2019" },
      { key: "genre", now: "", after: "Rock" },
      { key: "cover", now: "in the file", after: "from the catalog" },
    ]);
  });

  it("leaves the cover empty on the side that has none", () => {
    const rows = factRows(facts({ cover: false }), facts({ cover: false }), FACT_LABELS);

    expect(rows.find((row) => row.key === "cover")).toEqual({ key: "cover", now: "", after: "" });
  });
});

describe("copyRows", () => {
  it("names a lossless format instead of its bitrate, whatever its case", () => {
    const rows = copyRows(copy({ format: "FLAC", bitrateKbps: 950 }), copy(), COPY_LABELS);

    expect(rows).toEqual([
      { key: "format", have: "FLAC", mine: "MP3" },
      { key: "quality", have: "Lossless", mine: "192 kbps" },
      { key: "length", have: "3:30", mine: "3:30" },
    ]);
  });

  it("says a side has no file yet and leaves its other cells empty", () => {
    const rows = copyRows(null, copy({ bitrateKbps: null, format: null }), COPY_LABELS);

    expect(rows).toEqual([
      { key: "format", have: "No file yet", mine: "" },
      { key: "quality", have: "", mine: "" },
      { key: "length", have: "", mine: "3:30" },
    ]);
  });
});

describe("joinChoiceOf", () => {
  it("sends a member to someone who can join, even when the song is busy", () => {
    expect(joinChoiceOf(preview({ existing: { trackId: "t", busy: true, copy: copy() } }), false)).toBe("ask");
  });

  it("holds the join while the library's song is still in flight", () => {
    expect(joinChoiceOf(preview({ existing: { trackId: "t", busy: true, copy: null } }), true)).toBe("busy");
  });

  it.each([
    ["the library's song has no file", preview({ existing: { trackId: "t", busy: false, copy: null } })],
    ["the local song has no file", preview({ own: null })],
  ])("offers one way to join when %s", (_label, given) => {
    expect(joinChoiceOf(given, true)).toBe("single");
  });

  it("asks which file stays when both have one", () => {
    expect(joinChoiceOf(preview(), true)).toBe("pick");
  });
});
