import { describe, expect, it } from "vitest";

import {
  createAlbumLibraryState,
  createAlbumSearchPage,
  createCatalogState,
  createMusicAlbum,
  createMusicTrack,
  createTrackLibraryState,
  createTrackSearchPage,
} from "@test/factories";

import { canHideOwned, hiddenOfPages, stateOfPages, tilesOfPages, tracksOfPages, uniqueById } from "../helpers";

describe("uniqueById", () => {
  it("keeps the first occurrence of each id in order", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "a" }, { id: "c" }, { id: "b" }];

    expect(uniqueById(items).map((item) => item.id)).toEqual(["a", "b", "c"]);
  });
});

describe("tracksOfPages", () => {
  it("joins the pages and drops a track the catalog repeated on a later page", () => {
    const first = createTrackSearchPage([createMusicTrack({ id: "t1" }), createMusicTrack({ id: "t2" })]);
    const second = createTrackSearchPage([createMusicTrack({ id: "t2" }), createMusicTrack({ id: "t3" })]);

    expect(tracksOfPages([first, second]).map((track) => track.id)).toEqual(["t1", "t2", "t3"]);
  });

  it("returns no tracks for album pages", () => {
    expect(tracksOfPages([createAlbumSearchPage([createMusicAlbum()])])).toEqual([]);
  });
});

describe("tilesOfPages", () => {
  it("returns the deduplicated tiles of non-track pages and nothing from track pages", () => {
    const albums = createAlbumSearchPage([createMusicAlbum({ id: "a1" }), createMusicAlbum({ id: "a1" })]);
    const tracks = createTrackSearchPage([createMusicTrack({ id: "t1" })]);

    expect(tilesOfPages([albums, tracks]).map((tile) => tile.id)).toEqual(["a1"]);
  });
});

describe("stateOfPages", () => {
  it("merges the library state of every page", () => {
    const first = createTrackSearchPage([], {
      state: createCatalogState({ tracks: { t1: createTrackLibraryState({ inLibrary: true }) } }),
    });
    const second = createTrackSearchPage([], {
      state: createCatalogState({ albums: { a1: createAlbumLibraryState({ inLibrary: true }) } }),
    });

    const state = stateOfPages([first, second]);

    expect(Object.keys(state.tracks)).toEqual(["t1"]);
    expect(Object.keys(state.albums)).toEqual(["a1"]);
  });
});

describe("hiddenOfPages", () => {
  const pages = [
    createTrackSearchPage([createMusicTrack({ id: "t1" })], { hiddenIds: ["h1", "h2", "h3"] }),
    createTrackSearchPage([createMusicTrack({ id: "t4" })], { hiddenIds: ["h3"] }),
  ];

  it("counts an item the catalog repeated on two pages once", () => {
    expect(hiddenOfPages(pages)).toBe(3);
  });
});

describe("canHideOwned", () => {
  it("offers hiding owned items only for songs and albums", () => {
    expect(canHideOwned("track")).toBe(true);
    expect(canHideOwned("album")).toBe(true);
    expect(canHideOwned("artist")).toBe(false);
    expect(canHideOwned("playlist")).toBe(false);
  });
});
