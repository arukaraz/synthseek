import { describe, it, expect } from "vitest";

import { getActiveFilter, getFlatResults } from "../helpers";
import { createMockTrackFull, createMockAlbumSimplified, createMockArtistFull } from "@test/factories";

function buildResponse() {
  return {
    tracks: { items: [createMockTrackFull({ id: "t1" })], total: 1 },
    albums: { items: [createMockAlbumSimplified({ id: "al1" })], total: 1 },
    artists: { items: [createMockArtistFull({ id: "ar1" })], total: 1 },
    playlists: { items: [], total: 0 },
  };
}

describe("getFlatResults", () => {
  it("returns an empty array when there is no response", () => {
    expect(getFlatResults(undefined)).toEqual([]);
  });

  it("flattens every present section into a single list", () => {
    const flat = getFlatResults(buildResponse());

    expect(flat.map((item) => item.id)).toEqual(["t1", "al1", "ar1"]);
  });

  it("tolerates missing sections", () => {
    const flat = getFlatResults({ tracks: { items: [createMockTrackFull({ id: "t1" })], total: 1 } });

    expect(flat).toHaveLength(1);
  });
});

describe("getActiveFilter", () => {
  it("uses the filter param when it is a valid filter", () => {
    expect(getActiveFilter("album", "all")).toBe("album");
  });

  it("falls back to the initial filter when the param is null", () => {
    expect(getActiveFilter(null, "track")).toBe("track");
  });

  it("falls back to all when the candidate is not a valid filter", () => {
    expect(getActiveFilter("bogus", "all")).toBe("all");
  });
});
