import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";

import { makeFacts, makeFile, makeMatch, makeOwnTags } from "../../../../__tests__/fixtures";
import type { DropImportFile } from "../../../../types";
import { buildReviewModel } from "../../helpers";
import type { FileEntry } from "../../types";
import { rowChipOf, rowCoverOf, rowSubtitleText, rowTextOf } from "../helpers";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as unknown as TFunction<"library">;

const own = (title: string, artist: string, rest = {}) => makeOwnTags({ title, artist, ...rest });

const conflict = (
  kind: "audio" | "tags" | "length",
  observed: { artist: string | null; title: string | null } = { artist: "Heard", title: "Song" }
) => ({
  kind,
  matched: { externalId: "cat:9", artist: "Matched", title: "Tune" },
  observed,
});

function entryOf(file: DropImportFile, others: DropImportFile[] = [], grouped = true): FileEntry {
  const entry = buildReviewModel([file, ...others], grouped).byId.get(file.id);
  if (entry === undefined) throw new Error("the file is not in the model");
  return entry;
}

const ready = (id: string, rest: Partial<DropImportFile> = {}) =>
  makeFile({ id, status: "ready", match: makeMatch(), identified_by: "both", ...rest });

const waits = (id: string, rest: Partial<DropImportFile> = {}) => makeFile({ id, status: "pending_match", ...rest });

describe("row text, cover and chip", () => {
  it("names a file still being read by its file name and quality", () => {
    const entry = entryOf(makeFile({ id: "w", status: "received", original_name: "a.flac", facts: makeFacts() }));

    expect(rowTextOf(entry)).toEqual({ title: "a.flac", subtitle: { kind: "quality" } });
    expect(rowSubtitleText(entry.file, { kind: "quality" }, t)).toBe("MP3 320 kbps");
    expect(rowSubtitleText(makeFile(), { kind: "quality" }, t)).toBe("");
    expect(rowCoverOf(entry)).toEqual({ kind: "none" });
    expect(rowChipOf(entry, "reading")).toEqual({ tone: "neutral", key: "dropImport.row.waiting" });
  });

  it("names a matched file by its song", () => {
    const entry = entryOf(ready("r", { tag_title: "Tagged" }));

    expect(rowTextOf(entry)).toEqual({
      title: "Airbag",
      subtitle: { kind: "song", artist: "Radiohead", album: "OK Computer" },
    });
    expect(rowSubtitleText(entry.file, rowTextOf(entry).subtitle, t)).toBe("Radiohead · OK Computer");
    expect(rowCoverOf(entry)).toEqual({ kind: "catalog", url: "https://covers.test/ok.jpg" });
  });

  it("says how a ready file was matched, that it replaces a copy, or that it is being added", () => {
    expect(rowChipOf(entryOf(ready("r")), "review")).toEqual({ tone: "active", key: "dropImport.by.both" });
    expect(rowChipOf(entryOf(ready("r", { identified_by: "user" })), "review").key).toBe("dropImport.by.user");
    expect(rowChipOf(entryOf(ready("r", { identified_by: null })), "review").key).toBe("dropImport.result.ready");
    expect(rowChipOf(entryOf(ready("r", { collision_choice: "mine" })), "review").key).toBe("dropImport.row.replaces");
    expect(rowChipOf(entryOf(ready("r", { collision_choice: "mine" })), "adding").key).toBe("dropImport.row.adding");
    expect(rowChipOf(entryOf(ready("r", { status: "importing" })), "review").key).toBe("dropImport.row.adding");
  });

  it("names a file kept with its own tags by them, with a placeholder for what is blank", () => {
    const entry = entryOf(waits("o", { own_tags: own("", "", { album: "Demos", cover: "image" }) }));
    const text = rowTextOf(entry);

    expect(text).toEqual({ title: null, subtitle: { kind: "song", artist: null, album: "Demos" } });
    expect(rowSubtitleText(entry.file, text.subtitle, t)).toBe("dropImport.row.unknownArtist · Demos");
    expect(rowChipOf(entry, "review")).toEqual({ tone: "warning", key: "dropImport.need.title" });
    expect(rowCoverOf(entry)).toMatchObject({ kind: "staged" });
    expect(rowChipOf(entryOf(ready("o", { own_tags: own("A", "B"), identified_by: "own" })), "review").key).toBe(
      "dropImport.by.own"
    );
  });

  it("names a file with no song by its tags, or says it has none", () => {
    const tagged = entryOf(waits("n", { tag_title: "Song", tag_artist: "Band" }));
    const bare = entryOf(waits("n", { original_name: "track01.mp3" }));

    expect(rowTextOf(tagged)).toEqual({ title: "Song", subtitle: { kind: "text", text: "Band" } });
    expect(rowTextOf(bare)).toEqual({ title: "track01.mp3", subtitle: { kind: "noTags" } });
    expect(rowSubtitleText(bare.file, { kind: "noTags" }, t)).toBe("dropImport.row.noTags");
    expect(rowCoverOf(tagged)).toEqual({ kind: "none" });
    expect(rowChipOf(bare, "review")).toEqual({ tone: "warning", key: "dropImport.need.nomatch" });
  });

  it("leaves the second line blank for a file with a conflict and no artist tag", () => {
    const entry = entryOf(waits("c", { tag_title: "Song", identity_conflict: conflict("audio"), match: makeMatch() }));

    expect(rowTextOf(entry)).toEqual({ title: "Song", subtitle: { kind: "text", text: "" } });
    expect(rowCoverOf(entry)).toEqual({ kind: "none" });
  });

  it("counts the copies of a song uploaded twice, and shows its cover and the copy to choose's", () => {
    const twin = { identified_external_id: "cat:1", match: makeMatch(), tag_title: "Airbag" };
    const lead = waits("a", { ...twin, twin_of: "b", tag_artist: "Radiohead" });
    const entry = entryOf(lead, [waits("b", { ...twin, twin_of: "a" })]);

    expect(rowTextOf(entry)).toEqual({ title: "Airbag", subtitle: { kind: "copies", artist: "Radiohead", count: 2 } });
    expect(rowSubtitleText(lead, { kind: "copies", artist: "Radiohead", count: 2 }, t)).toBe(
      'dropImport.row.copies {"artist":"Radiohead","count":2}'
    );
    expect(rowSubtitleText(lead, { kind: "copies", artist: "", count: 3 }, t)).toBe(
      'dropImport.row.copiesPlain {"count":3}'
    );
    expect(rowCoverOf(entry)).toMatchObject({ kind: "catalog" });
    expect(rowCoverOf(entryOf(waits("c", { status: "awaiting_choice", match: makeMatch() })))).toMatchObject({
      kind: "catalog",
    });
  });

  it("names a file that does not fit its album by its file name", () => {
    const entry = entryOf(waits("s", { group_album_id: "al", tag_title: "Song", original_name: "07 x.flac" }));

    expect(rowTextOf(entry)).toEqual({ title: "Song", subtitle: { kind: "text", text: "07 x.flac" } });
    expect(rowChipOf(entry, "review").key).toBe("dropImport.need.misfit");
  });

  it("names a left out file by its file name and says why it is out", () => {
    const kept = ready("kept");
    const copy = entryOf(makeFile({ id: "copy", status: "discarded", twin_of: "kept", match: makeMatch() }), [kept]);
    const mine = entryOf(makeFile({ id: "mine", status: "discarded", original_name: "b.mp3" }));

    expect(rowTextOf(copy)).toEqual({ title: "song.mp3", subtitle: { kind: "secondCopy", title: "Airbag" } });
    expect(rowSubtitleText(copy.file, rowTextOf(copy).subtitle, t)).toBe(
      'dropImport.row.secondCopy {"title":"Airbag"}'
    );
    expect(rowTextOf(mine)).toEqual({ title: "b.mp3", subtitle: { kind: "leftOut" } });
    expect(rowSubtitleText(mine.file, { kind: "leftOut" }, t)).toBe("dropImport.row.leftOut");
    expect(rowChipOf(mine, "review")).toEqual({ tone: "neutral", key: "dropImport.result.out" });
  });

  it("names a file that could not be read by its file name", () => {
    const entry = entryOf(makeFile({ id: "f", status: "failed", match: makeMatch() }));

    expect(rowTextOf(entry)).toEqual({ title: "song.mp3", subtitle: { kind: "unreadable" } });
    expect(rowSubtitleText(entry.file, { kind: "unreadable" }, t)).toBe("dropImport.row.unreadable");
    expect(rowCoverOf(entry)).toEqual({ kind: "none" });
    expect(rowChipOf(entry, "review")).toEqual({ tone: "danger", key: "dropImport.result.failed" });
  });

  it("chips an added file and one the person already had by their result", () => {
    expect(rowChipOf(entryOf(makeFile({ status: "imported" })), "review")).toEqual({
      tone: "success",
      key: "dropImport.result.added",
    });
    expect(rowChipOf(entryOf(makeFile({ status: "already_in_library" })), "review")).toEqual({
      tone: "info",
      key: "dropImport.result.have",
    });
  });
});
