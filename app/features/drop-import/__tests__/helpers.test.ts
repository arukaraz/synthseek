import { describe, expect, it } from "vitest";

import { foldText } from "@utils/search";

import {
  addedTrackIds,
  collisionQualityLabel,
  conflictHint,
  defaultMatchQuery,
  deriveStep,
  heldTrackIds,
  matchesFileQuery,
  mosaicCovers,
  needsReason,
  nothingAdded,
  playlistTrackIds,
  resultStatuses,
  settledPercent,
  sharedAlbum,
  stagedFileClip,
  stripExtension,
} from "../helpers";
import { makeBatch, makeFile } from "./fixtures";

describe("needsReason", () => {
  it("names a copy to choose, a file whose sound or tags point elsewhere, and an unknown song", () => {
    expect(needsReason(makeFile({ status: "awaiting_choice" }))).toBe("copy");
    const conflicted = makeFile({
      status: "pending_match",
      identity_conflict: {
        kind: "tags",
        matched: { externalId: "deezer:1", artist: "A", title: "B" },
        observed: { artist: null, title: null },
      },
    });
    expect(needsReason(conflicted)).toBe("conflict");
    expect(needsReason(makeFile({ status: "pending_match" }))).toBe("unknown");
  });
});

describe("matchesFileQuery", () => {
  const file = makeFile({ original_name: "x.mp3", tag_title: "Canción", tag_artist: null, tag_album: "Álbum" });

  it("matches a folded query against the file name or any tag, and everything when empty", () => {
    expect(matchesFileQuery(file, "")).toBe(true);
    expect(matchesFileQuery(file, foldText("X.mp3"))).toBe(true);
    expect(matchesFileQuery(file, "cancion")).toBe(true);
    expect(matchesFileQuery(file, "album")).toBe(true);
    expect(matchesFileQuery(file, "other")).toBe(false);
  });
});

describe("resultStatuses", () => {
  it("keeps one status per label the user sees", () => {
    expect(resultStatuses()).toEqual([
      "received",
      "identified",
      "imported",
      "already_in_library",
      "pending_match",
      "discarded",
      "failed",
    ]);
  });
});

describe("stagedFileClip", () => {
  it("plays the staged file through its own audio route, keyed apart from other clips and named as uploaded", () => {
    expect(stagedFileClip(makeFile({ id: "f/1", tag_title: "Ya no", duration_ms: 201_400 }))).toEqual({
      key: "staged:f/1",
      subject: "file",
      src: "/api/v1/import/files/f%2F1/audio",
      title: "song.mp3",
      fallbackSeconds: 201,
    });
  });

  it("leaves the length to the audio when the tags carry none", () => {
    expect(stagedFileClip(makeFile({ id: "f2" }))).toMatchObject({ fallbackSeconds: null });
  });
});

describe("collisionQualityLabel", () => {
  const base = { format: "flac", lossless: true, bitrateKbps: 900, sampleRate: 44100, bitsPerSample: 16 };

  it("names a lossless file by bit depth and sample rate", () => {
    expect(collisionQualityLabel(base)).toBe("FLAC 16/44.1");
    expect(collisionQualityLabel({ ...base, sampleRate: 96000, bitsPerSample: 24 })).toBe("FLAC 24/96");
  });

  it("names a lossy file by bitrate", () => {
    expect(collisionQualityLabel({ ...base, format: "mp3", lossless: false, bitrateKbps: 192 })).toBe("MP3 192 kbps");
  });

  it("falls back to the format when the numbers are unknown", () => {
    expect(collisionQualityLabel({ ...base, bitsPerSample: null })).toBe("FLAC");
  });
});

describe("stripExtension and defaultMatchQuery", () => {
  it("drops the last extension and keeps dotless names intact", () => {
    expect(stripExtension("my.song.flac")).toBe("my.song");
    expect(stripExtension(".hidden")).toBe(".hidden");
  });

  it("prefers artist plus title, then title, then the bare filename", () => {
    expect(defaultMatchQuery(makeFile({ tag_artist: "An Artist", tag_title: "A Song" }))).toBe("An Artist A Song");
    expect(defaultMatchQuery(makeFile({ tag_title: "A Song" }))).toBe("A Song");
    expect(defaultMatchQuery(makeFile({ original_name: "mystery.flac" }))).toBe("mystery");
  });

  it("searches for the song the audio sounds like before the file's own tags", () => {
    const heard = makeFile({
      tag_artist: "Tagged Artist",
      tag_title: "Tagged Song",
      identity_conflict: {
        kind: "audio",
        matched: { externalId: "cat_1", artist: "Tagged Artist", title: "Tagged Song" },
        observed: { artist: "Heard Artist", title: "Heard Song" },
      },
    });
    const tagged = makeFile({
      tag_artist: "Tagged Artist",
      tag_title: "Tagged Song",
      identity_conflict: {
        kind: "tags",
        matched: { externalId: "cat_2", artist: "Matched Artist", title: "Matched Song" },
        observed: { artist: "Tagged Artist", title: "Tagged Song" },
      },
    });

    expect(defaultMatchQuery(heard)).toBe("Heard Artist Heard Song");
    expect(defaultMatchQuery(tagged)).toBe("Tagged Artist Tagged Song");
  });
});

describe("conflictHint", () => {
  const matched = { externalId: "cat_1", artist: "Radiohead", title: "Airbag" };

  it("names both songs when the check saw one", () => {
    expect(conflictHint({ kind: "audio", matched, observed: { artist: "Portishead", title: "Roads" } })).toEqual({
      key: "dropImport.conflict.audio",
      values: { matched: "Radiohead - Airbag", observed: "Portishead - Roads" },
    });
    expect(conflictHint({ kind: "tags", matched, observed: { artist: null, title: "Lucky" } })).toEqual({
      key: "dropImport.conflict.tags",
      values: { matched: "Radiohead - Airbag", observed: "Lucky" },
    });
  });

  it("names only the match when the check saw nothing it could name", () => {
    expect(conflictHint({ kind: "tags", matched, observed: { artist: null, title: null } }).key).toBe(
      "dropImport.conflict.tagsUnknown"
    );
    expect(conflictHint({ kind: "audio", matched, observed: { artist: null, title: null } }).key).toBe(
      "dropImport.conflict.audioUnknown"
    );
  });
});

describe("deriveStep", () => {
  it("starts on upload with no batch", () => {
    expect(deriveStep(undefined, null)).toBe("upload");
  });

  it("stays on check while the batch runs, even when the user moved on", () => {
    expect(deriveStep(makeBatch({ status: "processing" }), "done")).toBe("check");
  });

  it("waits on check for a pending file until the user moves on", () => {
    const batch = makeBatch({ status: "partial", pending_files: 1 });
    expect(deriveStep(batch, null)).toBe("check");
    expect(deriveStep(batch, "done")).toBe("done");
  });

  it("goes to done once nothing waits, and back to check when the user asks", () => {
    const batch = makeBatch({ status: "completed", imported_files: 2 });
    expect(deriveStep(batch, null)).toBe("done");
    expect(deriveStep(batch, "check")).toBe("check");
  });
});

describe("settledPercent and nothingAdded", () => {
  it("counts a pending file as not yet done", () => {
    expect(settledPercent(makeBatch({ total_files: 4, imported_files: 2, pending_files: 2 }))).toBe(50);
    expect(settledPercent(makeBatch())).toBe(0);
  });

  it("calls a finished batch with no song added a failure, and a waiting one not", () => {
    expect(nothingAdded(makeBatch({ failed_files: 2 }))).toBe(true);
    expect(nothingAdded(makeBatch({ already_in_library_files: 1 }))).toBe(false);
    expect(nothingAdded(makeBatch({ failed_files: 1, pending_files: 1 }))).toBe(false);
    expect(nothingAdded(makeBatch({ status: "processing" }))).toBe(false);
  });
});

describe("playlist track ids", () => {
  const files = [
    makeFile({ id: "c", original_name: "10 Ten.mp3", track_request_id: "t10" }),
    makeFile({ id: "a", original_name: "2 Two.mp3", track_request_id: "t2" }),
    makeFile({ id: "b", original_name: "1 One.mp3", status: "already_in_library", track_request_id: "t1" }),
    makeFile({ id: "d", original_name: "3 Three.mp3", track_request_id: null }),
    makeFile({ id: "e", original_name: "4 Four.mp3", status: "failed", track_request_id: "t4" }),
    makeFile({ id: "f", original_name: "5 Dup.mp3", status: "already_in_library", track_request_id: "t2" }),
  ];

  it("orders the added songs by file name, numbers read as numbers", () => {
    expect(addedTrackIds(files)).toEqual(["t2", "t10"]);
  });

  it("offers the held songs apart, without one already added", () => {
    expect(heldTrackIds(files)).toEqual(["t1"]);
  });

  it("appends the held songs only when asked", () => {
    expect(playlistTrackIds(files, false)).toEqual(["t2", "t10"]);
    expect(playlistTrackIds(files, true)).toEqual(["t2", "t10", "t1"]);
  });
});

describe("mosaicCovers and sharedAlbum", () => {
  it("takes distinct covers, added songs first, at most four", () => {
    const files = [
      makeFile({ id: "1", status: "already_in_library", cover_url: "held" }),
      makeFile({ id: "2", cover_url: "a" }),
      makeFile({ id: "3", cover_url: "a" }),
      makeFile({ id: "4", cover_url: "b" }),
      makeFile({ id: "5", cover_url: "c" }),
      makeFile({ id: "6", cover_url: "d" }),
    ];
    expect(mosaicCovers(files)).toEqual(["a", "b", "c", "d"]);
  });

  it("names the album only when every added song shares it", () => {
    expect(sharedAlbum([makeFile({ tag_album: "X" }), makeFile({ id: "2", tag_album: "X" })])).toBe("X");
    expect(sharedAlbum([makeFile({ tag_album: "X" }), makeFile({ id: "2", tag_album: "Y" })])).toBeNull();
    expect(sharedAlbum([makeFile({ tag_album: null })])).toBeNull();
  });
});
