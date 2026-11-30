import { describe, expect, it } from "vitest";

import { leadsWithBandcamp, linkCaption, linkName, storeMark } from "../helpers";
import type { PurchaseLink } from "../types";

function link(overrides: Partial<PurchaseLink> = {}): PurchaseLink {
  return {
    store: "bandcamp",
    label: "Bandcamp",
    url: "https://artist.bandcamp.com/album/x",
    kind: "album",
    ...overrides,
  };
}

describe("purchase link wording", () => {
  it("names a store link after the store and says what the link opens", () => {
    expect(linkName(link())).toBe("Bandcamp");
    expect(linkCaption(link())).toBe("Album page");
    expect(linkCaption(link({ kind: "free" }))).toBe("Free download");
    expect(linkCaption(link({ kind: "physical" }))).toBe("CD or vinyl");
    expect(linkCaption(link({ kind: "artist" }))).toBe("Artist page");
  });

  it("says a search link is a search, never a store page", () => {
    const search = link({ kind: "search", url: "https://bandcamp.com/search?q=x" });

    expect(linkName(search)).toBe("Search on Bandcamp");
    expect(linkCaption(search)).toBe("Search results");
  });

  it("names the artist's own site as their official website and shows its address under it", () => {
    const website = link({ store: "other", kind: "website", label: "daftpunk.com", url: "https://daftpunk.com" });

    expect(linkName(website)).toBe("Official website");
    expect(linkCaption(website)).toBe("daftpunk.com");
  });

  it("gives every known store a mark and an unknown one none", () => {
    expect(storeMark(link())).toBe("bc");
    expect(storeMark(link({ store: "qobuz" }))).toBe("Q");
    expect(storeMark(link({ store: "other" }))).toBeNull();
  });
});

describe("leadsWithBandcamp", () => {
  it("is true only when the first link is a Bandcamp page", () => {
    expect(leadsWithBandcamp([link(), link({ store: "qobuz" })])).toBe(true);
    expect(leadsWithBandcamp([link({ store: "qobuz" }), link()])).toBe(false);
    expect(leadsWithBandcamp([])).toBe(false);
  });

  it("does not count a Bandcamp search as a Bandcamp page", () => {
    expect(leadsWithBandcamp([link({ kind: "search" })])).toBe(false);
  });
});
