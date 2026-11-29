import { Settings } from "lucide-react";
import { describe, expect, it } from "vitest";

import { createTrack } from "@features/discover/components/TrendingHero/__tests__/fixtures";

import { gotoHref, omniOptions, optionId, optionText, resultOption, scopeTypes } from "../helpers";
import type { OmniDestination, OmniGotoOption } from "../types";

const GOTO: OmniGotoOption = {
  kind: "goto",
  key: "goto:settings",
  href: "/settings/overview",
  destination: "settings",
  icon: Settings,
  title: "Settings",
  subtitle: "Preferences",
};

function destination(href: string, target: OmniDestination): OmniGotoOption {
  return { ...GOTO, key: `goto:${href}`, href, destination: target };
}

const LIBRARY = destination("/library", "library");
const REQUESTS = destination("/requests", "requests");

function trackItem() {
  return createTrack({ id: "t1", title: "Karma Police", artists: [{ id: "a1", name: "Radiohead" }] });
}

describe("scopeTypes", () => {
  it("searches every content type for all, and one type otherwise", () => {
    expect(scopeTypes("all")).toEqual(expect.arrayContaining(["track", "album", "artist", "playlist"]));
    expect(scopeTypes("album")).toEqual(["album"]);
  });
});

describe("omniOptions", () => {
  it("shows the recent searches and then the go-to rows while the query is empty", () => {
    const options = omniOptions("  ", ["daft punk"], [], [GOTO]);

    expect(options.map((option) => option.kind)).toEqual(["recent", "goto"]);
  });

  it("shows the results, the see-all row for the trimmed query, then the go-to rows", () => {
    const result = resultOption(trackItem());
    const options = omniOptions(" karma ", ["daft punk"], [result], [GOTO]);

    expect(options.map((option) => option.kind)).toEqual(["result", "seeAll", "goto"]);
    expect(options[1]).toMatchObject({ kind: "seeAll", query: "karma" });
  });
});

describe("gotoHref", () => {
  it("goes to the plain page while nothing is typed", () => {
    expect(gotoHref(LIBRARY, "   ", "artist")).toBe("/library");
    expect(gotoHref(REQUESTS, "", "album")).toBe("/requests");
    expect(gotoHref(GOTO, "", "all")).toBe("/settings/overview");
  });

  it("opens the library on the view of the scope, searching the trimmed text", () => {
    expect(gotoHref(LIBRARY, " Queen ", "artist")).toBe("/library?tab=artists&q=Queen");
    expect(gotoHref(LIBRARY, "Queen", "album")).toBe("/library?tab=albums&q=Queen");
    expect(gotoHref(LIBRARY, "Queen", "playlist")).toBe("/library?tab=playlists&q=Queen");
    expect(gotoHref(LIBRARY, "Queen", "track")).toBe("/library?tab=tracks&q=Queen");
  });

  it("leaves the library view to the page when every kind is searched", () => {
    expect(gotoHref(LIBRARY, "Queen", "all")).toBe("/library?q=Queen");
  });

  it("filters the requests and sorts them by the scope, except for songs and every kind", () => {
    expect(gotoHref(REQUESTS, "Queen", "artist")).toBe("/requests?q=Queen&sort=artist");
    expect(gotoHref(REQUESTS, "Queen", "album")).toBe("/requests?q=Queen&sort=album");
    expect(gotoHref(REQUESTS, "Queen", "playlist")).toBe("/requests?q=Queen&sort=playlist");
    expect(gotoHref(REQUESTS, "queen", "track")).toBe("/requests?q=queen");
    expect(gotoHref(REQUESTS, "queen", "all")).toBe("/requests?q=queen");
  });

  it("carries only the text into the settings search, whatever the scope", () => {
    expect(gotoHref(GOTO, "Queen", "artist")).toBe("/settings?q=Queen");
    expect(gotoHref(GOTO, "Queen", "all")).toBe("/settings?q=Queen");
  });

  it("encodes text that an address cannot carry as written", () => {
    const href = gotoHref(LIBRARY, "AC/DC & friends", "all");

    expect(new URL(href, "http://localhost").searchParams.get("q")).toBe("AC/DC & friends");
  });
});

describe("resultOption", () => {
  it("names the result, describes it and carries the original item", () => {
    const item = trackItem();
    const option = resultOption(item);

    expect(option).toMatchObject({ kind: "result", key: "track:t1", title: "Karma Police", type: "track" });
    expect(optionText(option).subtitle).toContain("Radiohead");
  });
});

describe("optionText", () => {
  it("words the recent, see-all and go-to rows", () => {
    expect(optionText({ kind: "recent", key: "r", query: "nin" })).toEqual({ title: "nin", subtitle: "" });
    expect(optionText({ kind: "seeAll", key: "s", query: "nin" })).toEqual({
      title: "See all results for “nin”",
      subtitle: "Catalog, with filters",
    });
    expect(optionText(GOTO)).toEqual({ title: "Settings", subtitle: "Preferences" });
  });
});

describe("optionId", () => {
  it("derives a stable id inside the listbox", () => {
    expect(optionId(3)).toBe("omni-search-options-3");
  });
});
