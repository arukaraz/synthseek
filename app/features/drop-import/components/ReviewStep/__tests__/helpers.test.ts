import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";

import { formatBytes, formatTrackDuration } from "@utils/formatters";
import { foldText } from "@utils/search";

import { makeFacts, makeFile, makeMatch, makeOwnTags, makeQuality } from "../../../__tests__/fixtures";
import type { DropImportFile, ReviewPhase } from "../../../types";
import { MULTI_KEY } from "../constants";
import {
  albumFolderOf,
  albumKey,
  albumTrackOf,
  buildReviewModel,
  catalogCover,
  changedRows,
  changedTags,
  conflictSongs,
  defaultSongQuery,
  destinationParts,
  fileCoverOf,
  fileMetaParts,
  filledFromName,
  isCheckable,
  isRowSelected,
  leftOutCopyOf,
  matchesFileQuery,
  namePartsOf,
  needCount,
  needFilterOptions,
  numberFromInput,
  numberedTags,
  observedSongQuery,
  ownCoverOf,
  resultCount,
  resultFilterOptions,
  reviewShown,
  rowChipOf,
  rowCoverOf,
  rowElement,
  rowSubtitleText,
  rowTextOf,
  sameOwnTags,
  savedRows,
  secondsOf,
  sharedTagOf,
  songTitleOf,
  steppedEntry,
  stripPercent,
  stripSegments,
  twinCompareRows,
  withCoverChoice,
  withinSameLength,
  withSharedTag,
  withTagField,
} from "../helpers";
import type { FileEntry, ReviewViewState } from "../types";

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

function state(overrides: Partial<ReviewViewState> = {}): ReviewViewState {
  return {
    tabMode: { kind: "auto" },
    selected: null,
    pinned: false,
    query: "",
    needFilter: "all",
    resultFilter: "all",
    checkedIds: [],
    multiIds: [],
    ...overrides,
  };
}

function entryOf(file: DropImportFile, others: DropImportFile[] = [], grouped = true): FileEntry {
  const entry = buildReviewModel([file, ...others], grouped).byId.get(file.id);
  if (entry === undefined) throw new Error("the file is not in the model");
  return entry;
}

const ready = (id: string, rest: Partial<DropImportFile> = {}) =>
  makeFile({ id, status: "ready", match: makeMatch(), identified_by: "both", ...rest });

const waits = (id: string, rest: Partial<DropImportFile> = {}) => makeFile({ id, status: "pending_match", ...rest });

describe("buildReviewModel", () => {
  it("lists what needs the person by reason, in the order the reasons are shown", () => {
    const files = [
      waits("copy", { status: "awaiting_choice" }),
      waits("length", { identity_conflict: conflict("length") }),
      waits("conflict", { identity_conflict: conflict("audio") }),
      waits("retitle", { own_tags: own("A", "B") }),
      waits("title", { own_tags: own("", "B") }),
      waits("nomatch"),
    ];

    const model = buildReviewModel(files, true);

    expect(model.needs.map((entry) => entry.key)).toEqual([
      "nomatch",
      "title",
      "retitle",
      "conflict",
      "length",
      "copy",
    ]);
    expect(model.needs.map((entry) => entry.need)).toEqual([
      "nomatch",
      "title",
      "retitle",
      "conflict",
      "length",
      "copy",
    ]);
    expect(model.results).toEqual([]);
  });

  it("shows the copies of one song as a single row, the first one uploaded, that knows its fellows", () => {
    const twin = { identified_external_id: "cat:1", match: makeMatch() };
    const files = [
      waits("a", { ...twin, twin_of: "b" }),
      waits("b", { ...twin, twin_of: "a" }),
      waits("other", { identified_external_id: "cat:2", match: makeMatch({ externalId: "cat:2" }), twin_of: "gone" }),
    ];

    const model = buildReviewModel(files, true);

    expect(model.needs.map((entry) => entry.key)).toEqual(["a", "other"]);
    expect(model.byId.get("a")?.fellows.map((file) => file.id)).toEqual(["a", "b"]);
    expect(model.byId.get("b")?.fellows.map((file) => file.id)).toEqual(["a", "b"]);
    expect(model.byId.get("other")?.fellows.map((file) => file.id)).toEqual(["other"]);
  });

  it("groups the files of an album into one row and keeps them out of the list of single files", () => {
    const files = [
      ready("m1", { group_album_id: "al" }),
      ready("m2", { group_album_id: "al", status: "imported" }),
      waits("stray", { group_album_id: "al" }),
      ready("solo"),
    ];

    const model = buildReviewModel(files, true);
    const [album] = model.albums;

    expect(album).toMatchObject({ id: "al", key: albumKey("al"), title: "OK Computer", artist: "Radiohead" });
    expect(album?.members.map((file) => file.id)).toEqual(["m1", "m2"]);
    expect(album?.misfits.map((file) => file.id)).toEqual(["stray"]);
    expect(album?.state).toBe("ready");
    expect(model.results.map((entry) => entry.key)).toEqual([albumKey("al"), "solo"]);
    expect(model.byId.get("stray")?.selectKey).toBe(albumKey("al"));
    expect(model.byId.get("m1")?.selectKey).toBe("m1");
  });

  it("calls an album added only when every one of its files was added", () => {
    const added = buildReviewModel(
      [
        ready("m1", { group_album_id: "al", status: "imported" }),
        ready("m2", { group_album_id: "al", status: "imported" }),
      ],
      true
    );
    expect(added.albums[0]?.state).toBe("added");
  });

  it("leaves a file that kept its own tags, was left out or still waits out of its album", () => {
    const files = [
      ready("m1", { group_album_id: "al" }),
      ready("own", { group_album_id: "al", own_tags: own("A", "B"), match: null }),
      ready("out", { group_album_id: "al", status: "discarded" }),
      waits("conflict", { group_album_id: "al", match: makeMatch(), identity_conflict: conflict("length") }),
    ];

    const model = buildReviewModel(files, true);

    expect(model.albums[0]?.members.map((file) => file.id)).toEqual(["m1"]);
    expect(model.albums[0]?.misfits).toEqual([]);
    expect(model.results.map((entry) => entry.key)).toEqual([albumKey("al"), "own", "out"]);
    expect(model.needs.map((entry) => entry.key)).toEqual(["conflict"]);
  });

  it("keeps a group with only stray files reachable without giving it a row of its own", () => {
    const model = buildReviewModel([waits("stray", { group_album_id: "al" })], true);

    expect(model.albums.map((album) => album.key)).toEqual([albumKey("al")]);
    expect(model.results).toEqual([]);
    expect(model.needs[0]?.selectKey).toBe(albumKey("al"));
  });

  it("shows every file on its own to someone who does not see albums", () => {
    const files = [ready("m1", { group_album_id: "al" }), waits("stray", { group_album_id: "al" })];

    const model = buildReviewModel(files, false);

    expect(model.albums).toEqual([]);
    expect(model.results.map((entry) => entry.key)).toEqual(["m1"]);
    expect(model.byId.get("stray")).toMatchObject({ need: "nomatch", selectKey: "stray" });
  });

  it("orders the identified files by result and puts the ones still being read last", () => {
    const files = [
      makeFile({ id: "waiting", status: "received" }),
      makeFile({ id: "failed", status: "failed" }),
      makeFile({ id: "out", status: "discarded" }),
      makeFile({ id: "have", status: "already_in_library" }),
      makeFile({ id: "added", status: "imported" }),
      ready("adding", { status: "confirmed" }),
      ready("ready"),
    ];

    const model = buildReviewModel(files, true);

    expect(model.results.map((entry) => entry.key)).toEqual([
      "adding",
      "ready",
      "added",
      "have",
      "out",
      "failed",
      "waiting",
    ]);
    expect(model.counts.total).toBe(7);
  });

  it("says a left out file is a second copy only while the copy it points at is still in", () => {
    const files = [
      ready("kept"),
      makeFile({ id: "copy", status: "discarded", twin_of: "kept" }),
      makeFile({ id: "mine", status: "discarded" }),
      makeFile({ id: "orphan", status: "discarded", twin_of: "gone" }),
      makeFile({ id: "pair-a", status: "discarded", twin_of: "pair-b" }),
      makeFile({ id: "pair-b", status: "discarded", twin_of: "pair-a" }),
    ];

    const model = buildReviewModel(files, true);
    const reason = (id: string) => model.byId.get(id)?.leftOut;

    expect(reason("copy")).toBe("copy");
    expect(reason("mine")).toBe("you");
    expect(reason("orphan")).toBe("you");
    expect(reason("pair-a")).toBe("you");
    expect(reason("kept")).toBeNull();
  });
});

describe("leftOutCopyOf", () => {
  it("finds the copy that was left out for this file, and none once it is back", () => {
    const kept = ready("kept");
    const copy = makeFile({ id: "copy", status: "discarded", twin_of: "kept" });

    expect(leftOutCopyOf(kept, [kept, copy])).toBe(copy);
    expect(leftOutCopyOf(kept, [kept, { ...copy, status: "ready" }])).toBeNull();
    expect(leftOutCopyOf(kept, [kept, { ...copy, twin_of: "other" }])).toBeNull();
  });
});

describe("matchesFileQuery", () => {
  const file = makeFile({
    original_name: "x.mp3",
    tag_title: "Canción",
    tag_album: "Álbum",
    match: makeMatch({ title: "Airbag", artist: "Radiohead", album: "OK Computer" }),
    own_tags: own("Propia", "Banda", { album: "Disco" }),
  });

  it("matches a folded query against the file name, its tags, its song or its own tags", () => {
    expect(matchesFileQuery(file, "")).toBe(true);
    expect(matchesFileQuery(file, foldText("X.mp3"))).toBe(true);
    expect(matchesFileQuery(file, "cancion")).toBe(true);
    expect(matchesFileQuery(file, "album")).toBe(true);
    expect(matchesFileQuery(file, "radiohead")).toBe(true);
    expect(matchesFileQuery(file, "ok computer")).toBe(true);
    expect(matchesFileQuery(file, "propia")).toBe(true);
    expect(matchesFileQuery(file, "disco")).toBe(true);
    expect(matchesFileQuery(file, "other")).toBe(false);
  });
});

describe("reviewShown", () => {
  const files = [
    ready("r1"),
    ready("r2", { match: makeMatch({ title: "Lucky" }) }),
    makeFile({ id: "have", status: "already_in_library" }),
    waits("n1", { tag_title: "Mystery" }),
    waits("c1", { status: "awaiting_choice" }),
    makeFile({ id: "w1", status: "received" }),
  ];
  const model = buildReviewModel(files, true);
  const shown = (overrides: Partial<ReviewViewState> = {}, phase: ReviewPhase = "review") =>
    reviewShown(model, phase, state(overrides));

  it("opens on what needs the person in review, and on the identified files while reading or adding", () => {
    expect(shown().tab).toBe("needs");
    expect(shown({}, "reading").tab).toBe("identified");
    expect(shown({}, "adding").tab).toBe("identified");
    expect(reviewShown(buildReviewModel([ready("r1")], true), "review", state()).tab).toBe("identified");
  });

  it("stays on the tab the person clicked", () => {
    expect(shown({ tabMode: { kind: "fixed", tab: "identified" } }).tab).toBe("identified");
    expect(shown({ tabMode: { kind: "fixed", tab: "needs" } }, "reading").tab).toBe("needs");
  });

  it("follows the selected file to the tab that holds it, and falls back when it is in neither", () => {
    expect(shown({ tabMode: { kind: "follow" }, selected: "r1" }).tab).toBe("identified");
    expect(shown({ tabMode: { kind: "follow" }, selected: "n1" }, "reading").tab).toBe("needs");
    expect(shown({ tabMode: { kind: "follow" }, selected: "gone" }).tab).toBe("needs");
    expect(shown({ tabMode: { kind: "follow" }, selected: null }, "reading").tab).toBe("identified");
  });

  it("narrows the list by reason or result and by the search, and reads a filter with nothing left as All", () => {
    expect(shown({ needFilter: "copy" }).entries.map((entry) => entry.key)).toEqual(["c1"]);
    expect(shown({ needFilter: "twin" })).toMatchObject({ needFilter: "all" });
    expect(shown({ needFilter: "twin" }).entries.map((entry) => entry.key)).toEqual(["n1", "c1"]);
    expect(shown({ query: "  MYSTERY " }).entries.map((entry) => entry.key)).toEqual(["n1"]);

    const identified = { tabMode: { kind: "fixed", tab: "identified" } } as const;
    expect(shown({ ...identified, resultFilter: "have" }).entries.map((entry) => entry.key)).toEqual(["have"]);
    expect(shown({ ...identified, resultFilter: "failed" })).toMatchObject({ resultFilter: "all" });
    expect(shown({ ...identified, query: "lucky" }).entries.map((entry) => entry.key)).toEqual(["r2"]);
    expect(shown({ ...identified }).entries.map((entry) => entry.key)).toEqual(["r1", "r2", "have", "w1"]);
  });

  it("selects the first row when nothing is selected, in review only, and never one still being read", () => {
    expect(shown().selection).toBe("n1");
    expect(shown({}, "reading").selection).toBeNull();
    expect(shown({}, "adding").selection).toBeNull();

    const reading = buildReviewModel([makeFile({ id: "w1", status: "received" }), ready("r1")], true);
    expect(reviewShown(reading, "review", state()).selection).toBe("r1");
    const onlyWaiting = buildReviewModel([makeFile({ id: "w1", status: "received" })], true);
    expect(reviewShown(onlyWaiting, "review", state()).selection).toBeNull();
  });

  it("holds a selection the person made wherever the file is, and drops one that no longer exists", () => {
    expect(shown({ selected: "r1", pinned: true }).selection).toBe("r1");
    expect(shown({ selected: "gone", pinned: true }).selection).toBe("n1");
  });

  it("holds an unpinned selection only while its row is in the list", () => {
    expect(shown({ selected: "c1" }).selection).toBe("c1");
    expect(shown({ selected: "r1" }).selection).toBe("n1");
    expect(shown({ selected: "c1", query: "mystery" }).selection).toBe("n1");
  });

  it("holds a selected album while the album exists", () => {
    const grouped = buildReviewModel([ready("m1", { group_album_id: "al" }), waits("n1")], true);
    expect(reviewShown(grouped, "review", state({ selected: albumKey("al"), pinned: true })).selection).toBe(
      albumKey("al")
    );
  });

  it("keeps only the checked files that can still be checked", () => {
    expect(shown({ checkedIds: ["r1", "n1", "c1", "have", "gone"] }).checked.map((file) => file.id)).toEqual([
      "r1",
      "n1",
    ]);
    expect(shown({ checkedIds: ["r1"] }, "adding").checked).toEqual([]);
  });

  it("keeps the files being edited together while they keep their own tags, and the editor open while any is left", () => {
    const kept = buildReviewModel(
      [ready("o1", { own_tags: own("A", "B"), match: null }), waits("o2", { own_tags: own("", "") }), ready("r1")],
      true
    );
    const multi = reviewShown(kept, "review", state({ selected: MULTI_KEY, multiIds: ["o1", "o2", "r1", "gone"] }));

    expect(multi.multi.map((file) => file.id)).toEqual(["o1", "o2"]);
    expect(multi.selection).toBe(MULTI_KEY);
    expect(reviewShown(kept, "review", state({ selected: MULTI_KEY, multiIds: ["r1"] })).selection).toBe("o2");
  });
});

describe("isCheckable", () => {
  const files = [
    ready("solo"),
    ready("member", { group_album_id: "al" }),
    ready("own", { own_tags: own("A", "B"), match: null }),
    waits("nomatch"),
    waits("title", { own_tags: own("", "") }),
    waits("retitle", { own_tags: own("A", "B") }),
    waits("conflict", { identity_conflict: conflict("audio") }),
    waits("copy", { status: "awaiting_choice" }),
    makeFile({ id: "added", status: "imported" }),
  ];
  const model = buildReviewModel(files, true);
  const checkable = (id: string, phase: ReviewPhase = "review") => {
    const entry = model.byId.get(id);
    return entry !== undefined && isCheckable(entry, model, phase);
  };

  it("lets the person check a ready file outside an album and a file with no song or no title", () => {
    expect(["solo", "own", "nomatch", "title", "retitle"].map((id) => checkable(id))).toEqual([
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  it("offers no checkbox for a file in an album, one with a decision of its own or one already added", () => {
    expect(["member", "conflict", "copy", "added"].map((id) => checkable(id))).toEqual([false, false, false, false]);
  });

  it("offers no checkbox outside the review", () => {
    expect(checkable("solo", "reading")).toBe(false);
    expect(checkable("nomatch", "adding")).toBe(false);
  });
});

describe("moving through the list", () => {
  const model = buildReviewModel([ready("a"), ready("b"), ready("c")], true);

  it("steps to the neighbour row and stops at both ends", () => {
    expect(steppedEntry(model.results, "a", 1)?.key).toBe("b");
    expect(steppedEntry(model.results, "b", -1)?.key).toBe("a");
    expect(steppedEntry(model.results, "a", -1)).toBeNull();
    expect(steppedEntry(model.results, "c", 1)).toBeNull();
    expect(steppedEntry(model.results, "gone", 1)).toBeNull();
  });

  it("marks the selected row, the row of a selected copy, and none while several files are checked", () => {
    const twin = { identified_external_id: "cat:1", match: makeMatch() };
    const twins = buildReviewModel(
      [waits("a", { ...twin, twin_of: "b" }), waits("b", { ...twin, twin_of: "a" })],
      true
    );
    const [row] = twins.needs;
    if (row === undefined) throw new Error("the copies have no row");

    expect(isRowSelected(row, "a", 0)).toBe(true);
    expect(isRowSelected(row, "b", 1)).toBe(true);
    expect(isRowSelected(row, "c", 0)).toBe(false);
    expect(isRowSelected(row, null, 0)).toBe(false);
    expect(isRowSelected(row, "a", 2)).toBe(false);
  });

  it("finds a row by its key whatever characters the key holds", () => {
    const list = document.createElement("div");
    list.innerHTML = '<div data-row="plain"></div><div data-row=\'album:"x"]\'></div>';

    expect(rowElement(list, 'album:"x"]')).toBe(list.children[1]);
    expect(rowElement(list, "missing")).toBeNull();
    expect(rowElement(null, "plain")).toBeNull();
  });
});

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

  it("titles a song by its own tags, then its match, then its tags, then its file name", () => {
    expect(songTitleOf(makeFile({ own_tags: own("Own", "B"), match: makeMatch(), tag_title: "Tag" }))).toBe("Own");
    expect(songTitleOf(makeFile({ own_tags: own("", "B"), tag_title: "Tag" }))).toBe("Tag");
    expect(songTitleOf(makeFile({ match: makeMatch(), tag_title: "Tag" }))).toBe("Airbag");
    expect(songTitleOf(makeFile({ original_name: "raw.name.mp3" }))).toBe("raw.name");
  });
});

describe("filter options", () => {
  const model = buildReviewModel(
    [
      waits("n1"),
      waits("n2"),
      waits("c", { status: "awaiting_choice" }),
      ready("r"),
      makeFile({ id: "w", status: "received" }),
    ],
    true
  );

  it("offers All and each reason that has files, plus the chosen one even when it emptied", () => {
    expect(needFilterOptions(model, "all", t)).toEqual([
      { value: "all", label: "dropImport.toolbar.all", count: 3 },
      { value: "nomatch", label: "dropImport.need.nomatch", count: 2 },
      { value: "copy", label: "dropImport.need.copy", count: 1 },
    ]);
    expect(needFilterOptions(model, "twin", t).map((option) => option.value)).toEqual([
      "all",
      "nomatch",
      "twin",
      "copy",
    ]);
    expect(needCount(model, "nomatch")).toBe(2);
  });

  it("offers All over the identified files and each result that has files", () => {
    expect(resultFilterOptions(model.counts, "all", t)).toEqual([
      { value: "all", label: "dropImport.toolbar.all", count: 1 },
      { value: "ready", label: "dropImport.result.ready", count: 1 },
    ]);
    expect(resultFilterOptions(model.counts, "out", t).map((option) => option.value)).toEqual(["all", "ready", "out"]);
  });

  it("counts the files being added with the ready ones", () => {
    const counts = buildReviewModel([ready("a"), ready("b", { status: "confirmed" })], true).counts;
    expect(resultCount(counts, "ready")).toBe(2);
    expect(resultCount(counts, "added")).toBe(0);
  });
});

describe("progress strip", () => {
  const counts = buildReviewModel(
    [
      makeFile({ id: "1", status: "imported" }),
      ready("2"),
      ready("3", { status: "confirmed" }),
      waits("4"),
      makeFile({ id: "5", status: "received" }),
    ],
    true
  ).counts;

  it("draws one segment per standing that has files, ready and adding together", () => {
    expect(stripSegments(counts, "review").map((segment) => [segment.key, segment.count, segment.labelKey])).toEqual([
      ["added", 1, "dropImport.result.added"],
      ["ready", 2, "dropImport.result.ready"],
      ["needs", 1, "dropImport.strip.needs"],
      ["waiting", 1, "dropImport.row.waiting"],
    ]);
    expect(stripSegments(counts, "adding")[1]).toMatchObject({ key: "ready", labelKey: "dropImport.row.adding" });
  });

  it("measures progress by the files identified while reading and by the files added while adding", () => {
    expect(stripPercent(counts, "reading")).toBe(60);
    expect(stripPercent(counts, "review")).toBe(60);
    expect(stripPercent(counts, "adding")).toBe(20);
    expect(stripPercent(buildReviewModel([], true).counts, "reading")).toBe(0);
  });
});

describe("conflict and length helpers", () => {
  it("names the matched song and what the check saw, or nothing when it saw nothing it could name", () => {
    expect(conflictSongs(conflict("audio"))).toEqual({ matched: "Matched - Tune", observed: "Heard - Song" });
    expect(conflictSongs(conflict("tags", { artist: null, title: "Song" }))).toEqual({
      matched: "Matched - Tune",
      observed: "Song",
    });
    expect(conflictSongs(conflict("tags", { artist: null, title: null })).observed).toBeNull();
  });

  it("calls two lengths the same within three seconds, and never when the file's is unknown", () => {
    expect(withinSameLength(200, 203)).toBe(true);
    expect(withinSameLength(203, 200)).toBe(true);
    expect(withinSameLength(200, 204)).toBe(false);
    expect(withinSameLength(null, 200)).toBe(false);
  });

  it("rounds a length to whole seconds and keeps an unknown one unknown", () => {
    expect(secondsOf(201_499)).toBe(201);
    expect(secondsOf(201_500)).toBe(202);
    expect(secondsOf(null)).toBeNull();
  });

  it("searches for the matched song of a length conflict, then the file's own or read tags, then its name", () => {
    const tagged = { tag_artist: "Tag Artist", tag_title: "Tag Title" };
    expect(defaultSongQuery(makeFile({ ...tagged, identity_conflict: conflict("length") }))).toBe("Matched Tune");
    expect(defaultSongQuery(makeFile({ ...tagged, identity_conflict: conflict("audio") }))).toBe(
      "Tag Artist Tag Title"
    );
    expect(defaultSongQuery(makeFile({ ...tagged, own_tags: own("Own Title", "Own Artist") }))).toBe(
      "Own Artist Own Title"
    );
    expect(defaultSongQuery(makeFile({ tag_title: "Tag Title" }))).toBe("Tag Title");
    expect(defaultSongQuery(makeFile({ original_name: "my_lost-song.flac" }))).toBe("my lost song");
  });

  it("searches for what the check observed, with whatever of it has a name", () => {
    expect(observedSongQuery(makeFile({ identity_conflict: conflict("audio") }))).toBe("Heard Song");
    expect(observedSongQuery(makeFile({ identity_conflict: conflict("audio", { artist: null, title: "Song" }) }))).toBe(
      "Song"
    );
    expect(observedSongQuery(makeFile())).toBe("");
  });
});

describe("covers", () => {
  const file = makeFile({ id: "f 1", updated_at: new Date(5_000), facts: makeFacts({ hasCover: true }) });

  it("shows the image the person chose, versioned by the file's last change", () => {
    expect(ownCoverOf(file, own("A", "B", { cover: "image" }))).toEqual({
      kind: "staged",
      src: "/api/v1/import/files/f%201/cover?v=5000",
    });
  });

  it("shows the picture the file carries only when it carries one", () => {
    expect(ownCoverOf(file, own("A", "B", { cover: "file" }))).toEqual({
      kind: "staged",
      src: "/api/v1/import/files/f%201/embedded-cover",
    });
    expect(ownCoverOf(makeFile({ facts: makeFacts() }), own("A", "B", { cover: "file" }))).toEqual({ kind: "none" });
    expect(ownCoverOf(makeFile(), own("A", "B", { cover: "file" }))).toEqual({ kind: "none" });
    expect(ownCoverOf(file, own("A", "B", { cover: "none" }))).toEqual({ kind: "none" });
  });

  it("shows a file's own cover when it keeps its tags, and its song's otherwise", () => {
    expect(fileCoverOf({ ...file, own_tags: own("A", "B", { cover: "file" }), match: makeMatch() })).toMatchObject({
      kind: "staged",
    });
    expect(fileCoverOf(makeFile({ match: makeMatch({ coverUrl: "m" }), cover_url: "c" }))).toEqual(catalogCover("m"));
    expect(fileCoverOf(makeFile({ cover_url: "c" }))).toEqual({ kind: "catalog", url: "c" });
    expect(fileCoverOf(makeFile())).toEqual({ kind: "none" });
  });
});

describe("editing a file's own tags", () => {
  const tags = own("Song", "Band", { trackNumber: 3, year: 1999 });

  it("tells two sets of tags apart by any field", () => {
    expect(sameOwnTags(tags, { ...tags })).toBe(true);
    for (const change of [
      { title: "x" },
      { artist: "x" },
      { albumArtist: "x" },
      { album: "x" },
      { trackNumber: 4 },
      { discNumber: 2 },
      { year: 2000 },
      { genre: "x" },
      { isrc: "x" },
      { cover: "file" as const },
    ]) {
      expect(sameOwnTags(tags, { ...tags, ...change })).toBe(false);
    }
  });

  it("reads a number from what was typed, digits only, and nothing as no number", () => {
    expect(numberFromInput("12")).toBe(12);
    expect(numberFromInput(" 1a2 ")).toBe(12);
    expect(numberFromInput("abc")).toBeNull();
    expect(numberFromInput("")).toBeNull();
  });

  it("sets a text field as typed and a number field as a number", () => {
    expect(withTagField(tags, "title", " New ").title).toBe(" New ");
    expect(withTagField(tags, "isrc", "US1").isrc).toBe("US1");
    expect(withTagField(tags, "trackNumber", "07").trackNumber).toBe(7);
    expect(withTagField(tags, "discNumber", "x").discNumber).toBeNull();
    expect(withTagField(tags, "year", "2001").year).toBe(2001);
    expect(withTagField(tags, "genre", "Rock")).toMatchObject({ title: "Song", genre: "Rock" });
  });

  it("takes the file's picture or no cover as a choice, and nothing else", () => {
    expect(withCoverChoice(tags, "file")?.cover).toBe("file");
    expect(withCoverChoice(tags, "none")?.cover).toBe("none");
    expect(withCoverChoice(tags, "choose")).toBeNull();
    expect(withCoverChoice(tags, "image")).toBeNull();
  });

  it("reads artist, album, track number and title out of a file name", () => {
    expect(namePartsOf("Radiohead - OK Computer 01 - Airbag.flac")).toEqual({
      title: "Airbag",
      artist: "Radiohead",
      album: "OK Computer",
      trackNumber: 1,
    });
    expect(namePartsOf("Band - Song.mp3")).toEqual({ title: "Song", artist: "Band", album: null, trackNumber: null });
    expect(namePartsOf("A - B - C - D.mp3")).toEqual({ title: "D", artist: "A", album: "B - C", trackNumber: null });
    expect(namePartsOf("A - Album 123 - D.mp3")).toMatchObject({ album: "Album 123", trackNumber: null });
    expect(namePartsOf("my_cool-song.mp3")).toEqual({
      title: "my cool song",
      artist: null,
      album: null,
      trackNumber: null,
    });
  });

  it("fills the title from the file name and keeps what the name does not say", () => {
    const kept = own("Old", "Kept Artist", { album: "Kept Album", trackNumber: 9, genre: "Rock" });

    expect(filledFromName(kept, "my_song.mp3")).toEqual({ ...kept, title: "my song" });
    expect(filledFromName(kept, "Band - Disc 02 - Tune.mp3")).toEqual({
      ...kept,
      title: "Tune",
      artist: "Band",
      album: "Disc",
      trackNumber: 2,
    });
  });

  it("shows a field shared by every file, and nothing when the files differ", () => {
    const files = [own("A", "Band", { year: 1999 }), own("B", "Band", { year: 2001 })];

    expect(sharedTagOf(files, "artist")).toBe("Band");
    expect(sharedTagOf(files, "year")).toBeNull();
    expect(sharedTagOf([own("A", "B"), own("C", "B")], "year")).toBe("");
    expect(sharedTagOf([own("A", "B", { year: 1999 })], "year")).toBe("1999");
    expect(sharedTagOf([], "artist")).toBeNull();
  });

  it("sets a shared field on one file's tags, the year as a number", () => {
    expect(withSharedTag(tags, "artist", "Other").artist).toBe("Other");
    expect(withSharedTag(tags, "album", "Disc").album).toBe("Disc");
    expect(withSharedTag(tags, "genre", "Pop").genre).toBe("Pop");
    expect(withSharedTag(tags, "year", "2010").year).toBe(2010);
    expect(withSharedTag(tags, "year", "").year).toBeNull();
  });

  it("numbers the files in the order they are listed", () => {
    const files = [
      { file: makeFile({ id: "a" }), tags: own("A", "B", { trackNumber: 7 }) },
      { file: makeFile({ id: "b" }), tags: own("C", "D") },
    ];

    expect(
      numberedTags(files).map(({ file, tags: numbered }) => [file.id, numbered.trackNumber, numbered.title])
    ).toEqual([
      ["a", 1, "A"],
      ["b", 2, "C"],
    ]);
  });

  it("keeps only the files whose tags differ from the ones saved", () => {
    const saved = own("A", "B");
    const files = [
      { file: makeFile({ id: "same", own_tags: saved }), tags: { ...saved } },
      { file: makeFile({ id: "changed", own_tags: saved }), tags: { ...saved, album: "New" } },
      { file: makeFile({ id: "unsaved" }), tags: saved },
    ];

    expect(changedTags(files).map(({ file }) => file.id)).toEqual(["changed", "unsaved"]);
  });
});

describe("what will be saved", () => {
  const labels = { inFile: "in file", fromCatalog: "from catalog" };
  const match = makeMatch({ year: "1997", genre: null, trackNumber: 1 });

  it("saves the catalog's value where it has one and keeps the file's where it has none", () => {
    const file = makeFile({
      facts: makeFacts({ title: "airbag", artist: "Radiohead", album: null, trackNumber: 1, year: 1996, genre: "Alt" }),
    });

    expect(savedRows(file, match, labels)).toEqual([
      { key: "title", inFile: "airbag", saved: "Airbag" },
      { key: "artist", inFile: "Radiohead", saved: "Radiohead" },
      { key: "album", inFile: "", saved: "OK Computer" },
      { key: "track", inFile: "1", saved: "1" },
      { key: "year", inFile: "1996", saved: "1997" },
      { key: "genre", inFile: "Alt", saved: "Alt" },
      { key: "cover", inFile: "", saved: "from catalog" },
    ]);
    expect(changedRows(savedRows(file, match, labels))).toBe(4);
  });

  it("keeps the picture the file carries, and adds none when the catalog has none either", () => {
    const withCover = makeFile({ facts: makeFacts({ hasCover: true }) });
    const bare = makeFile({ facts: makeFacts() });

    expect(savedRows(withCover, match, labels).at(-1)).toEqual({ key: "cover", inFile: "in file", saved: "in file" });
    expect(savedRows(bare, makeMatch({ coverUrl: null }), labels).at(-1)).toEqual({
      key: "cover",
      inFile: "",
      saved: "",
    });
  });

  it("reads a file whose tags could not be read as having none", () => {
    const rows = savedRows(makeFile(), match, labels);

    expect(rows[0]).toEqual({ key: "title", inFile: "", saved: "Airbag" });
    expect(rows[5]).toEqual({ key: "genre", inFile: "", saved: "" });
    expect(changedRows(rows)).toBe(6);
  });
});

describe("file facts", () => {
  it("lists quality, length and size, leaving out what is unknown", () => {
    const file = makeFile({ duration_ms: 201_000, facts: makeFacts() });

    expect(fileMetaParts(file)).toEqual(["MP3 320 kbps", formatTrackDuration(201_000), formatBytes(8_000_000)]);
    expect(
      fileMetaParts(makeFile({ duration_ms: 0, facts: makeFacts({}, { quality: null, sizeBytes: null }) }))
    ).toEqual([]);
    expect(fileMetaParts(makeFile())).toEqual([]);
  });

  it("compares two copies by quality, length and size, saying unknown where one is not known", () => {
    const first = makeFile({ duration_ms: 201_000, facts: makeFacts() });
    const second = makeFile({
      facts: makeFacts(
        {},
        { quality: makeQuality({ format: "flac", lossless: true, bitsPerSample: 16 }), sizeBytes: null }
      ),
    });

    expect(twinCompareRows(first, second, "unknown")).toEqual([
      { key: "quality", first: "MP3 320 kbps", second: "FLAC 16/44.1" },
      { key: "length", first: formatTrackDuration(201_000), second: "unknown" },
      { key: "size", first: formatBytes(8_000_000), second: "unknown" },
    ]);
    expect(twinCompareRows(makeFile(), makeFile(), "?")[0]).toEqual({ key: "quality", first: "?", second: "?" });
  });

  it("splits where a file goes into the library and each folder", () => {
    expect(destinationParts({ libraryLabel: "Music", relativePath: "Band/Disc/01 Song.flac" })).toEqual([
      "Music",
      "Band",
      "Disc",
      "01 Song.flac",
    ]);
    expect(destinationParts({ libraryLabel: "", relativePath: "Band/Song.flac" })).toEqual(["Band", "Song.flac"]);
  });
});

describe("album helpers", () => {
  const tracks = [
    { id: "cat:1", number: 1, disc: 1, title: "Airbag", durationSeconds: 284 },
    { id: "cat:2", number: 2, disc: 1, title: "Paranoid Android", durationSeconds: 387 },
  ];

  it("finds the album's song a file is matched to", () => {
    expect(albumTrackOf(makeFile({ match: makeMatch({ externalId: "cat:2" }) }), tracks)?.title).toBe(
      "Paranoid Android"
    );
    expect(albumTrackOf(makeFile({ match: makeMatch({ externalId: "cat:9" }) }), tracks)).toBeNull();
    expect(albumTrackOf(makeFile(), tracks)).toBeNull();
  });

  it("names the folder the album goes to from the first file that has a destination", () => {
    const album = buildReviewModel(
      [
        ready("m1", { group_album_id: "al" }),
        ready("m2", {
          group_album_id: "al",
          destination: { libraryLabel: "Music", relativePath: "Radiohead/OK Computer/02 Song.flac" },
        }),
      ],
      true
    ).albums[0];
    if (album === undefined) throw new Error("the album is not in the model");

    expect(albumFolderOf(album)).toBe("Music / Radiohead / OK Computer");
    expect(albumFolderOf({ ...album, members: [ready("m1")] })).toBeNull();
  });
});
