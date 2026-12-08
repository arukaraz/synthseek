import { describe, expect, it } from "vitest";

import { makeFile, makeOwnTags } from "../../../../__tests__/fixtures";
import { changedTags, sharedTagOf, withSharedTag } from "../helpers";

const own = (title: string, artist: string, rest = {}) => makeOwnTags({ title, artist, ...rest });

describe("editing the tags shared by several files", () => {
  const tags = own("Song", "Band", { trackNumber: 3, year: 1999 });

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
