import { describe, expect, it } from "vitest";

import { EMPTY_NEVER } from "../constants";
import { hasNever, mergedNever, neverCount, neverEntries, withNever, withoutNever } from "../helpers";

const never = { artists: ["Bjork"], tracks: ["t1"], albums: [], genres: ["ambient"], maxRating: 2 };

describe("never list helpers", () => {
  it("counts every entry, the rating included", () => {
    expect(neverCount(never)).toBe(4);
    expect(neverCount(EMPTY_NEVER)).toBe(0);
  });

  it("lists the entries by kind, the rating last", () => {
    expect(neverEntries(never)).toEqual([
      { kind: "artist", value: "Bjork" },
      { kind: "track", value: "t1" },
      { kind: "genre", value: "ambient" },
      { kind: "rating", value: "2" },
    ]);
  });

  it("adds an entry once and stops at the limit of its kind", () => {
    const added = withNever(never, { kind: "artist", value: "Air" }, 2);

    expect(added.artists).toEqual(["Bjork", "Air"]);
    expect(withNever(added, { kind: "artist", value: "Air" }, 5)).toBe(added);
    expect(withNever(added, { kind: "artist", value: "Can" }, 2)).toBe(added);
    expect(withNever(never, { kind: "rating", value: "3" }, 2).maxRating).toBe(3);
  });

  it("removes an entry, or the rating, and knows which it holds", () => {
    expect(withoutNever(never, { kind: "artist", value: "Bjork" }).artists).toEqual([]);
    expect(withoutNever(never, { kind: "rating", value: "2" }).maxRating).toBeNull();
    expect(hasNever(never, { kind: "rating", value: "2" })).toBe(true);
    expect(hasNever(never, { kind: "album", value: "a1" })).toBe(false);
  });

  it("merges a copied list, keeping the stricter rating and no duplicates", () => {
    const copied = { ...EMPTY_NEVER, artists: ["Bjork", "Can"], albums: ["a1"], maxRating: 1 };

    const merged = mergedNever(never, copied, 500);

    expect(merged.artists).toEqual(["Bjork", "Can"]);
    expect(merged.albums).toEqual(["a1"]);
    expect(merged.maxRating).toBe(2);
    expect(mergedNever(EMPTY_NEVER, EMPTY_NEVER, 500).maxRating).toBeNull();
  });
});
