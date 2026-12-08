import { describe, expect, it } from "vitest";

import { makeFacts, makeFile, makeMatch } from "../../../../__tests__/fixtures";
import { changedRows, savedRows } from "../helpers";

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
