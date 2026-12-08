import { describe, expect, it } from "vitest";

import {
  addedTrackIds,
  collisionQualityLabel,
  deriveStep,
  descriptionKeyOf,
  heldTrackIds,
  keepsDockOnClose,
  keptAsTheyAreCount,
  mosaicCovers,
  needOf,
  nothingAdded,
  ownTagsComplete,
  playlistTrackIds,
  qualityText,
  reviewCounts,
  reviewPhase,
  segmentWidth,
  sharedAlbum,
  stagedFileClip,
  stagedFilePath,
  standingOf,
  stripExtension,
} from "../helpers";
import { makeBatch, makeFile, makeMatch, makeOwnTags } from "./fixtures";

const conflict = (kind: "audio" | "tags" | "length") => ({
  kind,
  matched: { externalId: "cat:1", artist: "A", title: "B" },
  observed: { artist: null, title: null },
});

describe("standingOf", () => {
  it("reads where a file stands from its status", () => {
    expect(standingOf(makeFile({ status: "received" }))).toBe("waiting");
    expect(standingOf(makeFile({ status: "identified" }))).toBe("waiting");
    expect(standingOf(makeFile({ status: "ready" }))).toBe("ready");
    expect(standingOf(makeFile({ status: "confirmed" }))).toBe("adding");
    expect(standingOf(makeFile({ status: "importing" }))).toBe("adding");
    expect(standingOf(makeFile({ status: "imported" }))).toBe("added");
    expect(standingOf(makeFile({ status: "already_in_library" }))).toBe("have");
    expect(standingOf(makeFile({ status: "pending_match" }))).toBe("needs");
    expect(standingOf(makeFile({ status: "awaiting_choice" }))).toBe("needs");
    expect(standingOf(makeFile({ status: "discarded" }))).toBe("out");
    expect(standingOf(makeFile({ status: "failed" }))).toBe("failed");
  });
});

describe("needOf", () => {
  it("asks nothing of a file that does not wait", () => {
    expect(needOf(makeFile({ status: "ready", match: makeMatch() }), true)).toBeNull();
    expect(needOf(makeFile({ status: "imported", twin_of: "x", match: makeMatch() }), true)).toBeNull();
  });

  it("names a copy to choose before anything else the file carries", () => {
    expect(needOf(makeFile({ status: "awaiting_choice", identity_conflict: conflict("audio") }), true)).toBe("copy");
  });

  it("asks for a title while the file's own tags lack one, and for a new one once they are complete", () => {
    const waiting = { status: "pending_match" as const };
    expect(needOf(makeFile({ ...waiting, own_tags: makeOwnTags({ title: "Song" }) }), true)).toBe("title");
    expect(needOf(makeFile({ ...waiting, own_tags: makeOwnTags({ artist: "Band" }) }), true)).toBe("title");
    expect(needOf(makeFile({ ...waiting, own_tags: makeOwnTags({ title: "Song", artist: "Band" }) }), true)).toBe(
      "retitle"
    );
  });

  it("tells a length that does not fit from a sound or tags that point elsewhere", () => {
    expect(needOf(makeFile({ status: "pending_match", identity_conflict: conflict("length") }), true)).toBe("length");
    expect(needOf(makeFile({ status: "pending_match", identity_conflict: conflict("audio") }), true)).toBe("conflict");
    expect(needOf(makeFile({ status: "pending_match", identity_conflict: conflict("tags") }), true)).toBe("conflict");
  });

  it("reads a waiting file that kept its match and points at another copy as uploaded twice", () => {
    expect(needOf(makeFile({ status: "pending_match", twin_of: "other", match: makeMatch() }), true)).toBe("twin");
    expect(needOf(makeFile({ status: "pending_match", twin_of: "other" }), true)).toBe("nomatch");
  });

  it("reads a grouped file with no song as not fitting its album only for someone who sees albums", () => {
    const stray = makeFile({ status: "pending_match", group_album_id: "album-1" });
    expect(needOf(stray, true)).toBe("misfit");
    expect(needOf(stray, false)).toBe("nomatch");
    expect(needOf(makeFile({ status: "pending_match" }), true)).toBe("nomatch");
  });
});

describe("ownTagsComplete", () => {
  it("needs both a title and an artist, blanks not counted", () => {
    expect(ownTagsComplete({ title: "Song", artist: "Band" })).toBe(true);
    expect(ownTagsComplete({ title: "  ", artist: "Band" })).toBe(false);
    expect(ownTagsComplete({ title: "Song", artist: "" })).toBe(false);
  });
});

describe("reviewCounts and reviewPhase", () => {
  const files = [
    makeFile({ id: "1", status: "received" }),
    makeFile({ id: "2", status: "ready" }),
    makeFile({ id: "3", status: "confirmed" }),
    makeFile({ id: "4", status: "imported" }),
    makeFile({ id: "5", status: "already_in_library" }),
    makeFile({ id: "6", status: "pending_match" }),
    makeFile({ id: "7", status: "discarded" }),
    makeFile({ id: "8", status: "failed" }),
  ];

  it("counts every file once, and as identified all but the waiting ones and the ones that need the person", () => {
    expect(reviewCounts(files)).toEqual({
      waiting: 1,
      needs: 1,
      ready: 1,
      adding: 1,
      added: 1,
      have: 1,
      out: 1,
      failed: 1,
      identified: 6,
      total: 8,
    });
  });

  it("reads a running batch as adding once a file is being added, and as reading before that", () => {
    expect(reviewPhase(makeBatch({ status: "processing", files }))).toBe("adding");
    expect(reviewPhase(makeBatch({ status: "processing", files: [makeFile({ status: "received" })] }))).toBe("reading");
    expect(reviewPhase(makeBatch({ status: "queued" }))).toBe("reading");
  });

  it("reads a batch that waits for the person or has ended as review", () => {
    expect(reviewPhase(makeBatch({ status: "review", files }))).toBe("review");
    expect(reviewPhase(makeBatch({ status: "partial" }))).toBe("review");
  });
});

describe("deriveStep and descriptionKeyOf", () => {
  it("starts on upload with no batch", () => {
    expect(deriveStep(undefined, null)).toBe("upload");
    expect(deriveStep(undefined, "check")).toBe("upload");
  });

  it("stays on check while the batch runs or waits for Add, whatever was chosen", () => {
    expect(deriveStep(makeBatch({ status: "processing" }), "done")).toBe("check");
    expect(deriveStep(makeBatch({ status: "queued" }), null)).toBe("check");
    expect(deriveStep(makeBatch({ status: "review" }), "done")).toBe("check");
  });

  it("shows an ended batch as done, files still waiting or not, until the person goes back", () => {
    expect(deriveStep(makeBatch({ status: "partial", pending_files: 1 }), null)).toBe("done");
    expect(deriveStep(makeBatch({ status: "completed" }), null)).toBe("done");
    expect(deriveStep(makeBatch({ status: "failed" }), null)).toBe("done");
    expect(deriveStep(makeBatch({ status: "partial", pending_files: 1 }), "check")).toBe("check");
  });

  it("describes the check step by what the batch is doing", () => {
    const reading = makeBatch({ status: "processing", files: [makeFile({ status: "received" })] });
    const adding = makeBatch({ status: "processing", files: [makeFile({ status: "importing" })] });
    expect(descriptionKeyOf("check", reading)).toBe("dropImport.modal.description.reading");
    expect(descriptionKeyOf("check", adding)).toBe("dropImport.modal.description.adding");
    expect(descriptionKeyOf("check", makeBatch({ status: "review" }))).toBe("dropImport.modal.description.review");
    expect(descriptionKeyOf("done", makeBatch())).toBe("dropImport.modal.description.done");
    expect(descriptionKeyOf("upload", undefined)).toBe("dropImport.modal.description.upload");
    expect(descriptionKeyOf("check", undefined)).toBe("dropImport.modal.description.upload");
  });
});

describe("keepsDockOnClose", () => {
  it("keeps a batch in the dock while it loads, runs, waits for Add or has files that wait", () => {
    expect(keepsDockOnClose(undefined)).toBe(true);
    expect(keepsDockOnClose(makeBatch({ status: "processing" }))).toBe(true);
    expect(keepsDockOnClose(makeBatch({ status: "review" }))).toBe(true);
    expect(keepsDockOnClose(makeBatch({ status: "partial", pending_files: 1 }))).toBe(true);
  });

  it("lets an ended batch with nothing waiting go", () => {
    expect(keepsDockOnClose(makeBatch({ status: "completed" }))).toBe(false);
    expect(keepsDockOnClose(makeBatch({ status: "partial", failed_files: 1 }))).toBe(false);
  });
});

describe("staged file paths", () => {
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

  it("builds any route of a staged file from its escaped id", () => {
    expect(stagedFilePath("a b", "/cover")).toBe("/api/v1/import/files/a%20b/cover");
  });
});

describe("quality labels", () => {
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
    expect(collisionQualityLabel({ ...base, lossless: false, bitrateKbps: null })).toBe("FLAC");
  });

  it("says unknown in the caller's word when no quality was read", () => {
    expect(qualityText(null, "unknown")).toBe("unknown");
    expect(qualityText(base, "unknown")).toBe("FLAC 16/44.1");
  });
});

describe("stripExtension and segmentWidth", () => {
  it("drops the last extension and keeps dotless names intact", () => {
    expect(stripExtension("my.song.flac")).toBe("my.song");
    expect(stripExtension(".hidden")).toBe(".hidden");
    expect(stripExtension("plain")).toBe("plain");
  });

  it("gives each segment its share of the bar, and nothing of an empty batch", () => {
    expect(segmentWidth(1, 4)).toBe("25%");
    expect(segmentWidth(3, 0)).toBe("0%");
  });
});

describe("nothingAdded", () => {
  it("calls a finished batch with no song added a failure, and a waiting one not", () => {
    expect(nothingAdded(makeBatch({ failed_files: 2 }))).toBe(true);
    expect(nothingAdded(makeBatch({ already_in_library_files: 1 }))).toBe(false);
    expect(nothingAdded(makeBatch({ failed_files: 1, pending_files: 1 }))).toBe(false);
    expect(nothingAdded(makeBatch({ status: "processing" }))).toBe(false);
    expect(nothingAdded(makeBatch({ status: "review" }))).toBe(false);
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

describe("mosaicCovers, sharedAlbum and keptAsTheyAreCount", () => {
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

  it("names the album only when every added song shares it, the matched album before the file's own", () => {
    expect(sharedAlbum([makeFile({ tag_album: "X" }), makeFile({ id: "2", tag_album: "X" })])).toBe("X");
    expect(sharedAlbum([makeFile({ tag_album: "X" }), makeFile({ id: "2", tag_album: "Y" })])).toBeNull();
    expect(sharedAlbum([makeFile({ tag_album: null })])).toBeNull();
    expect(
      sharedAlbum([
        makeFile({ tag_album: "Tagged", match: makeMatch({ album: "Catalog" }) }),
        makeFile({ id: "2", tag_album: "Other", own_tags: makeOwnTags({ album: "Catalog" }) }),
      ])
    ).toBe("Catalog");
  });

  it("counts the added files that kept their own tags", () => {
    expect(
      keptAsTheyAreCount([
        makeFile({ id: "1", own_tags: makeOwnTags({ title: "A", artist: "B" }) }),
        makeFile({ id: "2", match: makeMatch() }),
        makeFile({ id: "3", status: "ready", own_tags: makeOwnTags({ title: "A", artist: "B" }) }),
      ])
    ).toBe(1);
  });
});
