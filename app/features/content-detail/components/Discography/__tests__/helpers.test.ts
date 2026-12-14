import { describe, expect, it } from "vitest";

import { filterDiscography, isDiscographyFilter, isDiscographySort, orderedGroups, sortDiscography } from "../helpers";
import type { DiscographyAlbum, DiscographyGroup } from "../types";

function album(id: string, overrides: Partial<DiscographyAlbum> = {}): DiscographyAlbum {
  return {
    id,
    title: id,
    subtitle: null,
    image: null,
    inLibrary: false,
    libraryTrackCount: 0,
    totalTracks: 0,
    releaseDate: null,
    fans: null,
    ...overrides,
  };
}

function group(recordType: DiscographyGroup["recordType"], albumCount: number): DiscographyGroup {
  return {
    recordType,
    albums: Array.from({ length: albumCount }, (_, index) => album(`${recordType}-${index}`)),
  };
}

const complete = album("complete", { libraryTrackCount: 12, totalTracks: 12, releaseDate: "1980-01-01" });
const over = album("over", { libraryTrackCount: 14, totalTracks: 9, releaseDate: "1984-01-01" });
const mostly = album("mostly", { libraryTrackCount: 13, totalTracks: 20, releaseDate: "1975-01-01" });
const little = album("little", { libraryTrackCount: 1, totalTracks: 12, releaseDate: "1991-01-01" });
const oldMissing = album("oldMissing", { totalTracks: 0, releaseDate: "1973-01-01", fans: 900 });
const newMissing = album("newMissing", { totalTracks: 0, releaseDate: "2026-01-01", fans: 10 });
const all = [little, oldMissing, complete, newMissing, mostly, over];

const ids = (albums: DiscographyAlbum[]) => albums.map((entry) => entry.id);

describe("Discography helpers", () => {
  describe("orderedGroups", () => {
    it("drops groups with no albums", () => {
      const result = orderedGroups([group("album", 2), group("single", 0)]);
      expect(result.map((g) => g.recordType)).toEqual(["album"]);
    });

    it("sorts the groups into the canonical record-type order", () => {
      const result = orderedGroups([group("single", 1), group("live", 1), group("album", 1), group("ep", 1)]);
      expect(result.map((g) => g.recordType)).toEqual(["album", "ep", "single", "live"]);
    });

    it("returns an empty list when every group is empty", () => {
      expect(orderedGroups([group("album", 0), group("ep", 0)])).toEqual([]);
    });
  });

  describe("filterDiscography", () => {
    it("splits what you have into complete, counting more tracks than the edition as complete, and partial", () => {
      expect(ids(filterDiscography(all, "inLibrary"))).toEqual(["little", "complete", "mostly", "over"]);
      expect(ids(filterDiscography(all, "complete"))).toEqual(["complete", "over"]);
      expect(ids(filterDiscography(all, "partial"))).toEqual(["little", "mostly"]);
      expect(ids(filterDiscography(all, "missing"))).toEqual(["oldMissing", "newMissing"]);
      expect(filterDiscography(all, "all")).toHaveLength(all.length);
    });
  });

  describe("sortDiscography", () => {
    it("puts complete albums first, then partial ones by tracks you have, then the rest newest first", () => {
      expect(ids(sortDiscography(all, { sort: "have", direction: "desc" }))).toEqual([
        "over",
        "complete",
        "mostly",
        "little",
        "newMissing",
        "oldMissing",
      ]);
    });

    it("reverses only inside each block when ascending, keeping the albums you lack last", () => {
      expect(ids(sortDiscography(all, { sort: "have", direction: "asc" }))).toEqual([
        "complete",
        "over",
        "little",
        "mostly",
        "newMissing",
        "oldMissing",
      ]);
    });

    it("orders by release date, name and fans in the direction asked", () => {
      expect(ids(sortDiscography(all, { sort: "date", direction: "desc" }))).toEqual([
        "newMissing",
        "little",
        "over",
        "complete",
        "mostly",
        "oldMissing",
      ]);
      expect(ids(sortDiscography(all, { sort: "name", direction: "asc" }))).toEqual([
        "complete",
        "little",
        "mostly",
        "newMissing",
        "oldMissing",
        "over",
      ]);
      expect(ids(sortDiscography(all, { sort: "popularity", direction: "desc" })).slice(0, 2)).toEqual([
        "oldMissing",
        "newMissing",
      ]);
    });
  });

  it("accepts only the filters and sorts it offers from storage", () => {
    expect(isDiscographyFilter("partial")).toBe(true);
    expect(isDiscographyFilter("tracks")).toBe(false);
    expect(isDiscographySort("popularity")).toBe(true);
    expect(isDiscographySort("completion")).toBe(false);
  });
});
