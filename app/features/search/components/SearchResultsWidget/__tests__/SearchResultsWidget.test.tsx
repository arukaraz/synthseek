import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { SearchOverview, SearchPage } from "@api/__generated__/types";
import { fireEvent, renderWithProviders, screen } from "@test/test-utils";
import {
  createClassification,
  createCatalogState,
  createMusicAlbum,
  createMusicArtist,
  createMusicTrack,
  createSearchOverview,
  createTrackLibraryState,
  createTrackSearchPage,
} from "@test/factories";

import { SearchResultsWidget } from "../SearchResultsWidget";

const overview = vi.hoisted(() => ({
  data: undefined as SearchOverview | undefined,
  isLoading: false,
  isError: false,
  error: null as unknown,
  refetch: vi.fn(),
  isPlaceholderData: false,
}));

const page = vi.hoisted(() => ({
  data: undefined as { pages: SearchPage[] } | undefined,
  isLoading: false,
  isError: false,
  error: null as unknown,
  refetch: vi.fn(),
  isPlaceholderData: false,
  hasNextPage: false,
  isFetchingNextPage: false,
  fetchNextPage: vi.fn(),
}));

const pageCalls = vi.hoisted(() => ({ hideOwned: [] as boolean[] }));
const params = vi.hoisted(() => new URLSearchParams());
const replaceMock = vi.hoisted(() => vi.fn());
const flow = vi.hoisted(() => ({ openForResult: vi.fn(), requestResult: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => params,
}));

vi.mock("@hooks/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@hooks/api")>()),
  useSearchOverview: () => overview,
  useSearchPage: (_query: string, _type: string, hideOwned: boolean) => {
    pageCalls.hideOwned.push(hideOwned);
    return page;
  },
}));

vi.mock("@modules/providers/AuthProvider", () => ({ useAuthContext: () => ({ currentUser: null }) }));

vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => flow,
}));

function searchFor(query: string, filter?: string) {
  params.set("q", query);
  if (filter) params.set("filter", filter);
}

function overviewWithTopArtist(): SearchOverview {
  return createSearchOverview({
    topResult: { type: "artist", id: "ar1", exact: true },
    results: {
      artists: { items: [createMusicArtist({ id: "ar1", name: "Radiohead" })], total: 1, limit: 12, offset: 0 },
      tracks: {
        items: [createMusicTrack({ id: "t1", title: "Creep", artist: "Radiohead" })],
        total: 1,
        limit: 12,
        offset: 0,
      },
      albums: { items: [createMusicAlbum({ id: "al1", name: "OK Computer" })], total: 1, limit: 12, offset: 0 },
    },
    state: createCatalogState({
      tracks: { t1: createTrackLibraryState({ inLibrary: true, status: "complete", requestId: "r1" }) },
    }),
  });
}

describe("SearchResultsWidget", () => {
  beforeEach(() => {
    params.forEach((_, key) => params.delete(key));
    overview.data = undefined;
    overview.isLoading = false;
    overview.isError = false;
    overview.error = null;
    page.data = undefined;
    page.isLoading = false;
    page.isError = false;
    page.hasNextPage = false;
    pageCalls.hideOwned = [];
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows the start empty state when there is no query", () => {
    renderWithProviders(<SearchResultsWidget />);

    expect(screen.getByText("Start Searching")).toBeInTheDocument();
  });

  it("heads the results with the query and offers the page's tabs", () => {
    searchFor("radiohead");
    overview.data = overviewWithTopArtist();

    renderWithProviders(<SearchResultsWidget />);

    expect(screen.getByRole("heading", { name: 'Results for "radiohead"' })).toBeInTheDocument();
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "All",
      "Songs",
      "Artists",
      "Albums",
      "Playlists",
    ]);
  });

  it("leads with the top result and does not repeat it in its own section", () => {
    searchFor("radiohead");
    overview.data = overviewWithTopArtist();

    const { container } = renderWithProviders(<SearchResultsWidget />);

    expect(container.querySelector('[data-cy="search-top-result"]')).toHaveTextContent("Radiohead");
    expect(screen.getAllByText("Radiohead", { selector: "p" })).toHaveLength(1);
    expect(screen.getByText("Creep")).toBeInTheDocument();
    expect(screen.getByText("In your library")).toBeInTheDocument();
  });

  it("leaves focus where it was, so a key press cannot request the top song", () => {
    searchFor("creep");
    overview.data = createSearchOverview({
      topResult: { type: "track", id: "t1", exact: true },
      results: { tracks: { items: [createMusicTrack({ id: "t1", title: "Creep" })], total: 1, limit: 12, offset: 0 } },
    });

    renderWithProviders(<SearchResultsWidget />);

    expect(document.activeElement).toBe(document.body);
  });

  it("offers the top song's preview, since it leaves the song rows", () => {
    searchFor("creep");
    overview.data = createSearchOverview({
      topResult: { type: "track", id: "t1", exact: true },
      results: {
        tracks: {
          items: [createMusicTrack({ id: "t1", title: "Creep", preview_url: "https://cdn.example/creep.mp3" })],
          total: 1,
          limit: 12,
          offset: 0,
        },
      },
    });

    const { container } = renderWithProviders(<SearchResultsWidget />);

    expect(
      container.querySelector('[data-cy="search-top-result"] button[aria-label="Play the 30 second preview of Creep"]')
    ).toHaveTextContent(/^Preview$/);
  });

  it("says why the top result leads only when it matches the query exactly", () => {
    searchFor("radiohead");
    overview.data = overviewWithTopArtist();

    const { unmount } = renderWithProviders(<SearchResultsWidget />);
    expect(screen.getByText("Exact match")).toBeInTheDocument();
    unmount();

    overview.data = { ...overviewWithTopArtist(), topResult: { type: "artist", id: "ar1", exact: false } };
    renderWithProviders(<SearchResultsWidget />);
    expect(screen.queryByText("Exact match")).not.toBeInTheDocument();
  });

  it("offers no request on a top song already in the library", () => {
    searchFor("creep");
    overview.data = createSearchOverview({
      topResult: { type: "track", id: "t1", exact: true },
      results: { tracks: { items: [createMusicTrack({ id: "t1", title: "Creep" })], total: 1, limit: 12, offset: 0 } },
      state: createCatalogState({
        tracks: { t1: createTrackLibraryState({ inLibrary: true, status: "complete", requestId: "r1" }) },
      }),
    });

    const { container } = renderWithProviders(<SearchResultsWidget />);

    expect(container.querySelector('[data-cy="search-top-request"]')).toBeNull();
  });

  it("opens the top result when it is not a song", () => {
    searchFor("radiohead");
    overview.data = overviewWithTopArtist();

    renderWithProviders(<SearchResultsWidget />);
    fireEvent.click(screen.getByRole("button", { name: "View artist" }));

    expect(flow.openForResult).toHaveBeenCalledWith(expect.objectContaining({ type: "artist", id: "ar1" }));
  });

  it("names a detected genre beside the literal results and links to its page", () => {
    searchFor("jazz");
    overview.data = createSearchOverview({
      classification: createClassification({ intent: "genre", genreId: "129", genreName: "Jazz" }),
      results: { tracks: { items: [createMusicTrack()], total: 1, limit: 12, offset: 0 } },
    });

    renderWithProviders(<SearchResultsWidget />);

    expect(screen.getByText("Genre: Jazz")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse Jazz" })).toHaveAttribute("href", "/discover/category/129");
  });

  it("shows the no-results state when every section is empty", () => {
    searchFor("zzzz");
    overview.data = createSearchOverview();

    renderWithProviders(<SearchResultsWidget />);

    expect(screen.getByText("No Results Found")).toBeInTheDocument();
  });

  it("offers a retry when the overview fails", () => {
    searchFor("radiohead");
    overview.isError = true;
    overview.error = new Error("boom");

    renderWithProviders(<SearchResultsWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("Search failed")).toBeInTheDocument();
    expect(overview.refetch).toHaveBeenCalledTimes(1);
  });

  it("replaces the route with the chosen filter and drops it for All", () => {
    searchFor("radiohead", "album");
    page.data = { pages: [] };

    renderWithProviders(<SearchResultsWidget />);
    fireEvent.click(screen.getByRole("tab", { name: "Songs" }));
    fireEvent.click(screen.getByRole("tab", { name: "All" }));

    expect(replaceMock).toHaveBeenNthCalledWith(1, "/search?q=radiohead&filter=track", { scroll: false });
    expect(replaceMock).toHaveBeenNthCalledWith(2, "/search?q=radiohead", { scroll: false });
  });

  it("asks the server to hide owned songs when the switch is turned on", () => {
    searchFor("radiohead", "track");
    page.data = { pages: [createTrackSearchPage([createMusicTrack({ id: "t1", title: "Creep" })])] };

    renderWithProviders(<SearchResultsWidget />);
    fireEvent.click(screen.getByRole("switch"));

    expect(pageCalls.hideOwned.at(0)).toBe(false);
    expect(pageCalls.hideOwned.at(-1)).toBe(true);
  });

  it("does not offer hiding owned items for artists", () => {
    searchFor("radiohead", "artist");
    page.data = { pages: [] };

    renderWithProviders(<SearchResultsWidget />);

    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("loads the next page on demand", () => {
    searchFor("radiohead", "track");
    page.data = { pages: [createTrackSearchPage([createMusicTrack()], { nextOffset: 50 })] };
    page.hasNextPage = true;

    renderWithProviders(<SearchResultsWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));

    expect(page.fetchNextPage).toHaveBeenCalledTimes(1);
  });

  it("ends with a plain note when the catalog sent everything it has", () => {
    searchFor("radiohead", "track");
    page.data = {
      pages: [createTrackSearchPage([createMusicTrack({ id: "t1" }), createMusicTrack({ id: "t1" })])],
    };

    const { container } = renderWithProviders(<SearchResultsWidget />);

    expect(container.querySelector('[data-cy="search-end"]')).toHaveTextContent("That is everything for this search.");
  });

  it("keeps the plain note when the catalog dropped items mid-list without reaching the cap", () => {
    searchFor("radiohead", "track");
    page.data = { pages: [createTrackSearchPage([createMusicTrack({ id: "t1" })], { capped: false })] };

    const { container } = renderWithProviders(<SearchResultsWidget />);

    expect(container.querySelector('[data-cy="search-end"]')).toHaveTextContent("That is everything for this search.");
  });

  it("says everything is yours only when no further page could hold something new", () => {
    searchFor("radiohead", "track");
    page.data = {
      pages: [
        createTrackSearchPage([], { hiddenIds: Array.from({ length: 50 }, (_, index) => `h${index}`), nextOffset: 50 }),
      ],
    };
    page.hasNextPage = true;

    const { rerender } = renderWithProviders(<SearchResultsWidget />);

    expect(screen.queryByText("You have all of these")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Load more" })).toBeInTheDocument();

    page.hasNextPage = false;
    rerender(<SearchResultsWidget />);

    expect(screen.getByText("You have all of these")).toBeInTheDocument();
  });

  it("says the list was cut when paging stopped at the cap", () => {
    searchFor("radiohead", "track");
    page.data = { pages: [createTrackSearchPage([createMusicTrack({ id: "t1" })], { capped: true })] };

    const { container } = renderWithProviders(<SearchResultsWidget />);

    expect(container.querySelector('[data-cy="search-end"]')).toHaveTextContent("This is the first result.");
  });
});
