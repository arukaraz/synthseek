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
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("persists the FULL search string", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setSearch("rock"));
    rerender();

    expect(lastReplacedParams().get("q")).toBe("rock");
  });

  it("persists the FULL facet-search value, not just the last character", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setFacetSearch("genre", "Ro"));
    rerender();
    act(() => result.current.setFacetSearch("genre", "Rock"));
    rerender();

    expect(lastReplacedParams().get("fs_genre")).toBe("Rock");
  });

  it("toggles a facet value into the URL and keeps an existing search param", () => {
    currentSearch = "q=rock";
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setFilterValues("status", ["failed"]));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("status")).toBe("failed");
    expect(params.get("q")).toBe("rock");
  });

  it("writes the sort param", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setSort("title"));
    rerender();

    expect(lastReplacedParams().get("sort")).toBe("title");
  });

  it("composes cumulative params across successive control changes", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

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
    const { result } = renderHook(() => useLibraryUrlState("tracks"));

    expect(result.current.direction).toBeUndefined();
    expect(result.current.effectiveDirection).toBe("desc");
  });

  it("writes dir to the URL only when it differs from the sort default", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setDir("asc"));
    rerender();

    expect(lastReplacedParams().get("dir")).toBe("asc");
    expect(result.current.direction).toBe("asc");
    expect(result.current.effectiveDirection).toBe("asc");
  });

  it("drops the dir param when toggled back to the sort default", () => {
    currentSearch = "dir=asc";
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    expect(result.current.direction).toBe("asc");

    act(() => result.current.setDir("desc"));
    rerender();

    expect(lastReplacedParams().get("dir")).toBeNull();
  });

  it("clears dir when the sort changes", () => {
    currentSearch = "sort=title&dir=desc";
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setSort("artist"));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("sort")).toBe("artist");
    expect(params.get("dir")).toBeNull();
  });

  it("clears sort and dir when the view changes", () => {
    currentSearch = "tab=albums&sort=name&dir=asc";
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setTab("artists"));
    rerender();

    const params = lastReplacedParams();
    expect(params.get("tab")).toBe("artists");
    expect(params.get("sort")).toBeNull();
    expect(params.get("dir")).toBeNull();
  });

  it("round-trips an ignored dir value back to undefined", () => {
    currentSearch = "dir=sideways";
    const { result } = renderHook(() => useLibraryUrlState("tracks"));

    expect(result.current.direction).toBeUndefined();
  });

  it.each(["tracks", "albums"])("reads the library path filter from the URL on the %s view", (tab) => {
    currentSearch = `tab=${tab}&libraryPath=music,archive`;
    const { result } = renderHook(() => useLibraryUrlState("tracks"));

    expect(result.current.filters.libraryPath).toEqual(["music", "archive"]);
  });

  it("writes a library path choice to the URL", () => {
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setFilterValues("libraryPath", ["archive"]));
    rerender();

    expect(lastReplacedParams().get("libraryPath")).toBe("archive");
  });

  it("drops the library path filter with the rest when the filters are cleared", () => {
    currentSearch = "libraryPath=archive&status=failed";
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.clearFilters());
    rerender();

    expect(lastReplacedParams().get("libraryPath")).toBeNull();
  });

  it("shows an artist's tracks alone: the track view, that artist, and nothing left of the earlier query", () => {
    currentSearch = "tab=artists&q=sol&sort=name&dir=desc&genre=rock&status=failed&fs_genre=ro";
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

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
    const { result } = renderHook(() => useLibraryUrlState("tracks"));

    expect(result.current.view).toBe("stations");
    expect(result.current.filters.country).toEqual(["DE", "US"]);
    expect(result.current.filters.tag).toEqual(["jazz"]);
    expect(result.current.sort).toBe("name");
  });

  it("ignores the country filter on a view that does not own it", () => {
    currentSearch = "tab=tracks&country=DE";
    const { result } = renderHook(() => useLibraryUrlState("tracks"));

    expect(result.current.filters.country).toBeUndefined();
  });

  it("writes a country choice to the URL on the live radio view", () => {
    currentSearch = "tab=stations";
    const { result, rerender } = renderHook(() => useLibraryUrlState("tracks"));

    act(() => result.current.setFilterValues("country", ["DE"]));
    rerender();

    expect(lastReplacedParams().get("country")).toBe("DE");
  });

  it("reads the play-count sort from the URL", () => {
    currentSearch = "sort=allPlays";
    const { result } = renderHook(() => useLibraryUrlState("tracks"));

    expect(result.current.sort).toBe("allPlays");
  });

  it("opens a bare address on the account's default view", () => {
    const { result } = renderHook(() => useLibraryUrlState("albums"));

    expect(result.current.view).toBe("albums");
    expect(result.current.sort).toBe("recent");
  });

  it("lets the view in the address win over the account's default", () => {
    currentSearch = "tab=artists";
    const { result } = renderHook(() => useLibraryUrlState("albums"));

    expect(result.current.view).toBe("artists");
  });

  it("falls back to the account's default when the address names no known view", () => {
    currentSearch = "tab=genres";
    const { result } = renderHook(() => useLibraryUrlState("playlists"));

    expect(result.current.view).toBe("playlists");
  });

  it("writes the track view into the address when it is picked, so a non-track default cannot replace it", () => {
    currentSearch = "tab=albums";
    const { result, rerender } = renderHook(() => useLibraryUrlState("albums"));

    act(() => result.current.setTab("tracks"));
    rerender();

    expect(lastReplacedParams().get("tab")).toBe("tracks");
  });

  it("holds the view a bare address resolved to by writing it into the address", () => {
    const { result } = renderHook(() => useLibraryUrlState("albums"));

    act(() => result.current.holdView());

    expect(lastReplacedParams().get("tab")).toBe("albums");
  });

  it("leaves the address alone when it already names the view", () => {
    currentSearch = "tab=artists";
    const { result } = renderHook(() => useLibraryUrlState("albums"));

    act(() => result.current.holdView());

    expect(replaceMock).not.toHaveBeenCalled();
  });
});
