import { describe, expect, it } from "vitest";

import {
  addedTrackIds,
  collisionQualityLabel,
  defaultMatchQuery,
  deriveStep,
  heldTrackIds,
  mosaicCovers,
  nothingAdded,
  playlistTrackIds,
  settledPercent,
  sharedAlbum,
  stripExtension,
} from "../helpers";
import { makeBatch, makeFile } from "./fixtures";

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
});

describe("deriveStep", () => {
  it("starts on upload with no batch", () => {
    expect(deriveStep(undefined, false)).toBe("upload");
  });

  it("stays on check while the batch runs, even when skipped", () => {
    expect(deriveStep(makeBatch({ status: "processing" }), true)).toBe("check");
  });

  it("waits on check for a pending file until skipped", () => {
    const batch = makeBatch({ status: "partial", pending_files: 1 });
    expect(deriveStep(batch, false)).toBe("check");
    expect(deriveStep(batch, true)).toBe("done");
  });

  it("goes to done once nothing waits", () => {
    expect(deriveStep(makeBatch({ imported_files: 2 }), false)).toBe("done");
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
