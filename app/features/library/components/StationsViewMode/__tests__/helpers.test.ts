import { describe, expect, it } from "vitest";

import { createRadioStation } from "@test/factories";
import { countryLabelFor } from "@utils/countries";

import {
  addressHostOf,
  detachesFromDirectory,
  directoryInputOf,
  filterStations,
  isStationLive,
  searchStations,
  sortStations,
  stationFacets,
  stationFiltersOf,
  stationMarkOf,
  stationMenuKeys,
  stationUpdateInputOf,
  visibleStations,
  webAddressOf,
} from "../helpers";
import { ANY_COUNTRY } from "../constants";

const jazz = createRadioStation({
  id: "jazz",
  name: "Smooth Jazz",
  tags: ["Jazz", "Chill"],
  country: "us",
  addedAt: "2026-03-01T00:00:00.000Z",
});
const rock = createRadioStation({
  id: "rock",
  name: "Rock FM",
  tags: ["rock"],
  country: "DE",
  addedAt: "2026-01-01T00:00:00.000Z",
});
const talk = createRadioStation({
  id: "talk",
  name: "Talk 24",
  tags: [],
  country: null,
  addedAt: "2026-02-01T00:00:00.000Z",
});
const all = [jazz, rock, talk];

describe("stationFiltersOf", () => {
  it("upper-cases countries and lower-cases tags", () => {
    expect(stationFiltersOf({ country: ["de", "Us"], tag: [" Jazz "] })).toEqual({
      country: ["DE", "US"],
      tag: ["jazz"],
    });
  });

  it("is empty when the keys are absent", () => {
    expect(stationFiltersOf({})).toEqual({ country: [], tag: [] });
  });
});

describe("searchStations", () => {
  it("returns every station for a blank search", () => {
    expect(searchStations(all, "  ")).toEqual(all);
  });

  it("matches the name, ignoring case and accents", () => {
    expect(searchStations(all, "rOcK").map((s) => s.id)).toEqual(["rock"]);
  });

  it("matches a tag", () => {
    expect(searchStations(all, "chill").map((s) => s.id)).toEqual(["jazz"]);
  });

  it("needs every word to match", () => {
    expect(searchStations(all, "smooth rock")).toEqual([]);
  });
});

describe("filterStations", () => {
  it("keeps stations of any selected country and drops those without one", () => {
    const kept = filterStations(all, { country: ["DE", "US"], tag: [] });
    expect(kept.map((s) => s.id)).toEqual(["jazz", "rock"]);
  });

  it("matches tags case-insensitively", () => {
    expect(filterStations(all, { country: [], tag: ["jazz"] }).map((s) => s.id)).toEqual(["jazz"]);
  });

  it("combines both facets", () => {
    expect(filterStations(all, { country: ["DE"], tag: ["jazz"] })).toEqual([]);
  });

  it("can ignore one facet", () => {
    expect(filterStations(all, { country: ["DE"], tag: ["jazz"] }, "country").map((s) => s.id)).toEqual(["jazz"]);
  });
});

describe("sortStations", () => {
  it("sorts by name, both directions", () => {
    expect(sortStations(all, "name", "asc", "en").map((s) => s.id)).toEqual(["rock", "jazz", "talk"]);
    expect(sortStations(all, "name", "desc", "en").map((s) => s.id)).toEqual(["talk", "jazz", "rock"]);
  });

  it("sorts by when it was added", () => {
    expect(sortStations(all, "recent", "desc", "en").map((s) => s.id)).toEqual(["jazz", "talk", "rock"]);
    expect(sortStations(all, "recent", "asc", "en").map((s) => s.id)).toEqual(["rock", "talk", "jazz"]);
  });

  it("sorts by country name and leaves the ones without a country last", () => {
    const expected = [jazz, rock].sort((a, b) =>
      countryLabelFor(a.country ?? "").localeCompare(countryLabelFor(b.country ?? ""), "en")
    );
    expect(sortStations(all, "country", "asc", "en").map((s) => s.id)).toEqual([...expected.map((s) => s.id), "talk"]);
    expect(sortStations(all, "country", "desc", "en").at(-1)?.id).toBe("talk");
  });

  it("does not change the list it was given", () => {
    const input = [...all];
    sortStations(input, "name", "desc", "en");
    expect(input).toEqual(all);
  });
});

describe("visibleStations", () => {
  it("searches, filters and sorts together", () => {
    const shown = visibleStations(
      all,
      { search: "", sort: "name", direction: "asc", filters: { country: ["de", "us"] } },
      "en"
    );
    expect(shown.map((s) => s.id)).toEqual(["rock", "jazz"]);
  });
});

describe("stationFacets", () => {
  it("counts countries and tags, ranked by count", () => {
    const second = createRadioStation({ id: "second", tags: ["jazz"], country: "US" });
    const facets = stationFacets([jazz, second, rock], { search: "", filters: {} }, "en");

    expect(facets.country).toEqual([
      { value: "US", label: countryLabelFor("US"), count: 2 },
      { value: "DE", label: countryLabelFor("DE"), count: 1 },
    ]);
    expect(facets.tag[0]).toEqual({ value: "jazz", label: "jazz", count: 2 });
  });

  it("counts a station once per tag even when the tag repeats", () => {
    const repeated = createRadioStation({ tags: ["Pop", "pop"] });
    expect(stationFacets([repeated], { search: "", filters: {} }, "en").tag).toEqual([
      { value: "pop", label: "pop", count: 1 },
    ]);
  });

  it("keeps a selected value visible with a zero count when nothing matches it", () => {
    const facets = stationFacets([rock], { search: "", filters: { country: ["FR"] } }, "en");
    expect(facets.country.find((entry) => entry.value === "FR")).toEqual({
      value: "FR",
      label: countryLabelFor("FR"),
      count: 0,
    });
  });

  it("counts a facet without its own selection, so the choice can be widened", () => {
    const facets = stationFacets(all, { search: "", filters: { country: ["DE"] } }, "en");
    expect(facets.country.map((entry) => entry.value).sort()).toEqual(["DE", "US"]);
  });
});

describe("live marks", () => {
  it("treats connecting and playing as live", () => {
    expect(isStationLive("connecting")).toBe(true);
    expect(isStationLive("playing")).toBe(true);
    expect(isStationLive("failed")).toBe(false);
    expect(isStationLive(null)).toBe(false);
  });

  it("marks live, failed and nothing", () => {
    expect(stationMarkOf("playing")).toBe("live");
    expect(stationMarkOf("connecting")).toBe("live");
    expect(stationMarkOf("failed")).toBe("failed");
    expect(stationMarkOf(null)).toBeNull();
  });
});

describe("webAddressOf", () => {
  it("accepts http and https only", () => {
    expect(webAddressOf("https://radio.example.com")).toBe("https://radio.example.com");
    expect(webAddressOf("http://radio.example.com")).toBe("http://radio.example.com");
    expect(webAddressOf("javascript:alert(1)")).toBeNull();
    expect(webAddressOf("not an address")).toBeNull();
    expect(webAddressOf(null)).toBeNull();
  });
});

describe("stationMenuKeys", () => {
  it("offers Play, Edit and Remove for a plain station", () => {
    expect(stationMenuKeys(rock, null)).toEqual(["play", "edit", "remove"]);
  });

  it("swaps Play for Stop while the station is on", () => {
    expect(stationMenuKeys(rock, "playing")[0]).toBe("stop");
    expect(stationMenuKeys(rock, "connecting")[0]).toBe("stop");
    expect(stationMenuKeys(rock, "failed")[0]).toBe("play");
  });

  it("adds the website only with a web address", () => {
    expect(stationMenuKeys({ ...rock, homepageUrl: "https://rock.example.com" }, null)).toContain("website");
    expect(stationMenuKeys({ ...rock, homepageUrl: "ftp://rock.example.com" }, null)).not.toContain("website");
  });

  it("adds Refresh only for a station from the directory", () => {
    expect(stationMenuKeys({ ...rock, fromDirectory: true }, null)).toContain("refresh");
    expect(stationMenuKeys({ ...rock, fromDirectory: false }, null)).not.toContain("refresh");
  });
});

describe("directoryInputOf", () => {
  it("searches nothing until there is a name or a country", () => {
    expect(directoryInputOf("", ANY_COUNTRY)).toBeNull();
    expect(directoryInputOf("a", ANY_COUNTRY)).toBeNull();
  });

  it("searches by name alone, trimmed", () => {
    expect(directoryInputOf("  jazz ", ANY_COUNTRY)).toEqual({ query: "jazz", country: undefined });
  });

  it("searches by country alone, ignoring a too-short name", () => {
    expect(directoryInputOf("a", "DE")).toEqual({ query: undefined, country: "DE" });
  });

  it("searches by both", () => {
    expect(directoryInputOf("rock", "DE")).toEqual({ query: "rock", country: "DE" });
  });
});

describe("addressHostOf", () => {
  it("shows the host of a web address", () => {
    expect(addressHostOf("https://stream.example.com:8000/live.mp3")).toBe("stream.example.com:8000");
  });

  it("falls back to the text when it is not an address", () => {
    expect(addressHostOf("nonsense")).toBe("nonsense");
  });
});

describe("stationUpdateInputOf", () => {
  const station = createRadioStation({ id: "s", name: "Old", streamUrl: "https://a.example.com/s" });

  it("is null when nothing changed", () => {
    expect(stationUpdateInputOf(station, { name: " Old ", address: "https://a.example.com/s" })).toBeNull();
  });

  it("is null when both fields are blank", () => {
    expect(stationUpdateInputOf(station, { name: "", address: "" })).toBeNull();
  });

  it("sends only the name when only the name changed", () => {
    expect(stationUpdateInputOf(station, { name: "New", address: station.streamUrl })).toEqual({
      id: "s",
      name: "New",
    });
  });

  it("sends only the address when only the address changed", () => {
    expect(stationUpdateInputOf(station, { name: "Old", address: " https://b.example.com/s " })).toEqual({
      id: "s",
      streamUrl: "https://b.example.com/s",
    });
  });
});

describe("detachesFromDirectory", () => {
  it("is true only for a directory station whose address changed", () => {
    const fromDirectory = createRadioStation({ fromDirectory: true, streamUrl: "https://a.example.com/s" });
    expect(detachesFromDirectory(fromDirectory, "https://b.example.com/s")).toBe(true);
    expect(detachesFromDirectory(fromDirectory, " https://a.example.com/s ")).toBe(false);
    expect(detachesFromDirectory(fromDirectory, "  ")).toBe(false);
    expect(detachesFromDirectory({ ...fromDirectory, fromDirectory: false }, "https://b.example.com/s")).toBe(false);
  });
});
