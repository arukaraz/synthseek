import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useLibraryUrlState } from "../useLibraryUrlState";

let currentSearch = "";
const replaceMock = vi.fn((url: string) => {
  const queryIndex = url.indexOf("?");
  currentSearch = queryIndex >= 0 ? url.slice(queryIndex + 1) : "";
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn(), back: vi.fn(), forward: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/library",
  useSearchParams: () => new URLSearchParams(currentSearch),
}));

function lastReplacedParams(): URLSearchParams {
  if (replaceMock.mock.calls.length === 0) return new URLSearchParams();
  const url: string = replaceMock.mock.calls[replaceMock.mock.calls.length - 1][0];
  const queryIndex = url.indexOf("?");
  return new URLSearchParams(queryIndex >= 0 ? url.slice(queryIndex + 1) : "");
}

describe("useLibraryUrlState", () => {
  beforeEach(() => {
    currentSearch = "";
    replaceMock.mockClear();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("persists the FULL search string", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setSearch("rock"));
    rerender();

    expect(lastReplacedParams().get("q")).toBe("rock");
  });

  it("persists the FULL facet-search value, not just the last character", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setFacetSearch("genre", "Ro"));
    rerender();
    act(() => result.current.setFacetSearch("genre", "Rock"));
    rerender();

    expect(lastReplacedParams().get("fs_genre")).toBe("Rock");
  });

  it("toggles a facet value into the URL and keeps an existing search param", () => {
    currentSearch = "q=rock";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setFilterValues("status", ["failed"]));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("status")).toBe("failed");
    expect(params.get("q")).toBe("rock");
  });

  it("writes the sort param", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setSort("title"));
    rerender();

    expect(lastReplacedParams().get("sort")).toBe("title");
  });

  it("composes cumulative params across successive control changes", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setFilterValues("status", ["failed"]));
    rerender();
    act(() => result.current.setSearch("rock"));
    rerender();
    act(() => result.current.setSort("title"));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("status")).toBe("failed");
    expect(params.get("q")).toBe("rock");
    expect(params.get("sort")).toBe("title");
  });

  it("reflects the active sort's default direction when dir is unset", () => {
    currentSearch = "tab=tracks";
    const { result } = renderHook(() => useLibraryUrlState());

    expect(result.current.direction).toBeUndefined();
    expect(result.current.effectiveDirection).toBe("desc");
  });

  it("writes the chosen dir to the URL", () => {
    currentSearch = "tab=tracks";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setDir("asc"));
    rerender();

    expect(lastReplacedParams().get("dir")).toBe("asc");
    expect(result.current.direction).toBe("asc");
    expect(result.current.effectiveDirection).toBe("asc");
  });

  it("keeps a dir that equals the sort default in the URL, so it outweighs a remembered one", () => {
    currentSearch = "tab=tracks&dir=asc";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    expect(result.current.direction).toBe("asc");

    act(() => result.current.setDir("desc"));
    rerender();

    expect(lastReplacedParams().get("dir")).toBe("desc");
    expect(lastReplacedParams().get("sort")).toBe("recent");
  });

  it("clears dir when the sort changes", () => {
    currentSearch = "sort=title&dir=desc";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setSort("artist"));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("sort")).toBe("artist");
    expect(params.get("dir")).toBeNull();
  });

  it("clears sort and dir when the view changes", () => {
    currentSearch = "tab=albums&sort=name&dir=asc";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setTab("artists"));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("tab")).toBe("artists");
    expect(params.get("sort")).toBeNull();
    expect(params.get("dir")).toBeNull();
  });

  it("round-trips an ignored dir value back to undefined", () => {
    currentSearch = "dir=sideways";
    const { result } = renderHook(() => useLibraryUrlState());

    expect(result.current.direction).toBeUndefined();
  });

  it.each(["tracks", "albums"])("reads the library path filter from the URL on the %s view", (tab) => {
    currentSearch = `tab=${tab}&libraryPath=music,archive`;
    const { result } = renderHook(() => useLibraryUrlState());

    expect(result.current.filters.libraryPath).toEqual(["music", "archive"]);
  });

  it("writes a library path choice to the URL", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setFilterValues("libraryPath", ["archive"]));
    rerender();

    expect(lastReplacedParams().get("libraryPath")).toBe("archive");
  });

  it("drops the library path filter with the rest when the filters are cleared", () => {
    currentSearch = "libraryPath=archive&status=failed";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.clearFilters());
    rerender();

    expect(lastReplacedParams().get("libraryPath")).toBeNull();
  });

  it("shows an artist's tracks alone: the track view, that artist, and nothing left of the earlier query", () => {
    currentSearch = "tab=artists&q=sol&sort=name&dir=desc&genre=rock&status=failed&fs_genre=ro";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.showArtistTracks("Sol Baena"));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("tab")).toBe("tracks");
    expect(result.current.view).toBe("tracks");
    expect(result.current.filters.artist).toEqual(["Sol Baena"]);
    expect(params.get("artist")).toBe("Sol Baena");
    expect(params.get("q")).toBeNull();
    expect(params.get("sort")).toBeNull();
    expect(params.get("dir")).toBeNull();
    expect(params.get("genre")).toBeNull();
    expect(params.get("status")).toBeNull();
    expect(params.get("fs_genre")).toBeNull();
    expect(replaceMock).toHaveBeenCalledTimes(1);
  });

  it("opens the live radio view from the address and reads its country and tag filters", () => {
    currentSearch = "tab=stations&country=DE,US&tag=jazz";
    const { result } = renderHook(() => useLibraryUrlState());

    expect(result.current.view).toBe("stations");
    expect(result.current.filters.country).toEqual(["DE", "US"]);
    expect(result.current.filters.tag).toEqual(["jazz"]);
    expect(result.current.sort).toBe("name");
  });

  it("ignores the country filter on a view that does not own it", () => {
    currentSearch = "tab=tracks&country=DE";
    const { result } = renderHook(() => useLibraryUrlState());

    expect(result.current.filters.country).toBeUndefined();
  });

  it("writes a country choice to the URL on the live radio view", () => {
    currentSearch = "tab=stations";
    const { result, rerender } = renderHook(() => useLibraryUrlState());

    act(() => result.current.setFilterValues("country", ["DE"]));
    rerender();

    expect(lastReplacedParams().get("country")).toBe("DE");
  });

  it("reads the play-count sort from the URL", () => {
    currentSearch = "sort=allPlays";
    const { result } = renderHook(() => useLibraryUrlState());

    expect(result.current.sort).toBe("allPlays");
  });
});

describe("useLibraryUrlState remembers the last choice in this browser", () => {
  beforeEach(() => {
    currentSearch = "";
    replaceMock.mockClear();
    window.localStorage.clear();
  });

  function visit(search: string) {
    currentSearch = search;
    return renderHook(() => useLibraryUrlState());
  }

  it("opens on Artists, sorted by name, before anything was chosen", () => {
    const { result } = visit("");

    expect(result.current.ready).toBe(true);
    expect(result.current.view).toBe("artists");
    expect(result.current.sort).toBe("name");
    expect(result.current.effectiveDirection).toBe("asc");
  });

  it("opens on the view chosen last, after leaving the library", () => {
    const first = visit("");
    act(() => first.result.current.setTab("albums"));
    first.rerender();
    first.unmount();

    const { result } = visit("");

    expect(result.current.view).toBe("albums");
  });

  it("keeps each view's own sort and order", () => {
    const first = visit("tab=artists");
    act(() => first.result.current.setSort("myPlays"));
    first.rerender();
    act(() => first.result.current.setDir("asc"));
    first.rerender();
    act(() => first.result.current.setTab("albums"));
    first.rerender();

    expect(first.result.current.view).toBe("albums");
    expect(first.result.current.sort).toBe("recent");
    first.unmount();

    const { result } = visit("tab=artists");

    expect(result.current.sort).toBe("myPlays");
    expect(result.current.effectiveDirection).toBe("asc");
  });

  it("brings back the last view with its sort on a bare address", () => {
    const first = visit("tab=artists");
    act(() => first.result.current.setSort("allPlays"));
    first.rerender();
    first.unmount();

    const { result } = visit("");

    expect(result.current.view).toBe("artists");
    expect(result.current.sort).toBe("allPlays");
    expect(result.current.effectiveDirection).toBe("desc");
  });

  it("replaces a remembered sort when the view's default sort is chosen", () => {
    const first = visit("tab=artists");
    act(() => first.result.current.setSort("allPlays"));
    first.rerender();
    first.unmount();

    const second = visit("");
    act(() => second.result.current.setSort("name"));
    second.rerender();
    second.unmount();

    const { result } = visit("");

    expect(result.current.sort).toBe("name");
  });

  it("lets the address win over what is remembered, and remembers it", () => {
    const first = visit("tab=artists");
    act(() => first.result.current.setSort("allPlays"));
    first.rerender();
    first.unmount();

    const linked = visit("tab=stations");
    expect(linked.result.current.view).toBe("stations");
    linked.unmount();

    const { result } = visit("");

    expect(result.current.view).toBe("stations");
  });

  it("leaves another tab's choice alone and keeps its own view while open", () => {
    const opened = visit("tab=artists");
    const bare = visit("");
    expect(bare.result.current.view).toBe("artists");

    const otherTab = JSON.stringify({ view: "albums", sorts: { albums: { sort: "recent" } } });
    act(() => {
      window.localStorage.setItem("synthseek.library.view", otherTab);
      window.dispatchEvent(new StorageEvent("storage", { key: "synthseek.library.view", newValue: otherTab }));
    });
    opened.rerender();
    bare.rerender();

    expect(window.localStorage.getItem("synthseek.library.view")).toBe(otherTab);
    expect(opened.result.current.view).toBe("artists");
    expect(bare.result.current.view).toBe("artists");
    opened.unmount();
    bare.unmount();

    expect(visit("").result.current.view).toBe("albums");
  });

  it("keeps the sort another tab saved for another view when this tab saves its own", () => {
    const opened = visit("tab=artists");
    const otherTab = JSON.stringify({ view: "albums", sorts: { albums: { sort: "year", dir: "asc" } } });
    act(() => window.localStorage.setItem("synthseek.library.view", otherTab));

    act(() => opened.result.current.setSort("myPlays"));
    opened.rerender();
    opened.unmount();

    const bare = visit("");
    expect(bare.result.current.view).toBe("artists");
    expect(bare.result.current.sort).toBe("myPlays");
    bare.unmount();

    const { result } = visit("tab=albums");
    expect(result.current.sort).toBe("year");
    expect(result.current.effectiveDirection).toBe("asc");
  });

  it("opens another view with the sort another tab saved for it since this tab opened", () => {
    const opened = visit("tab=albums");
    const otherTab = JSON.stringify({ view: "artists", sorts: { artists: { sort: "myPlays" } } });
    act(() => window.localStorage.setItem("synthseek.library.view", otherTab));

    act(() => opened.result.current.setTab("artists"));
    opened.rerender();

    expect(opened.result.current.sort).toBe("myPlays");
    opened.unmount();
    expect(visit("tab=artists").result.current.sort).toBe("myPlays");
  });

  it("shows an artist's tracks with the track sort another tab saved since this tab opened", () => {
    const opened = visit("tab=artists");
    const otherTab = JSON.stringify({ view: "tracks", sorts: { tracks: { sort: "artist", dir: "desc" } } });
    act(() => window.localStorage.setItem("synthseek.library.view", otherTab));

    act(() => opened.result.current.showArtistTracks("Eminem"));
    opened.rerender();

    expect(opened.result.current.view).toBe("tracks");
    expect(opened.result.current.sort).toBe("artist");
    expect(opened.result.current.effectiveDirection).toBe("desc");
  });

  it("starts over on Artists when what is stored cannot be read", () => {
    window.localStorage.setItem("synthseek.library.view", "{not json");

    const { result } = visit("");

    expect(result.current.view).toBe("artists");
    expect(result.current.sort).toBe("name");
  });

  it("ignores a stored view or sort the library does not offer", () => {
    window.localStorage.setItem(
      "synthseek.library.view",
      JSON.stringify({ view: "genres", sorts: { artists: { sort: "bogus" }, albums: { sort: "name", dir: "asc" } } })
    );

    const { result } = visit("");

    expect(result.current.view).toBe("artists");
    expect(result.current.sort).toBe("name");
    act(() => result.current.setTab("albums"));
    expect(result.current.sort).toBe("name");
    expect(result.current.effectiveDirection).toBe("asc");
  });
});
