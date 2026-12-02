import type {
  AlbumLibraryState,
  CatalogLibraryState,
  ClassificationResult,
  GenrePageView,
  SearchOverview,
  SearchPage,
  TrackLibraryState,
} from "@api/__generated__/types";

export function createTrackLibraryState(overrides: Partial<TrackLibraryState> = {}): TrackLibraryState {
  return {
    inLibrary: false,
    requestId: null,
    slskd_request_id: null,
    status: null,
    failureReason: null,
    ...overrides,
  };
}

export function createAlbumLibraryState(overrides: Partial<AlbumLibraryState> = {}): AlbumLibraryState {
  return { inLibrary: false, libraryTrackCount: 0, totalTracks: 10, ...overrides };
}

export function createCatalogState(overrides: Partial<CatalogLibraryState> = {}): CatalogLibraryState {
  return { tracks: {}, albums: {}, ...overrides };
}

export function createClassification(overrides: Partial<ClassificationResult> = {}): ClassificationResult {
  return { intent: "specific", confidence: 1, source: "default", ...overrides };
}

export function createSearchOverview(overrides: Partial<SearchOverview> = {}): SearchOverview {
  return {
    classification: createClassification(),
    topResult: null,
    results: {},
    state: createCatalogState(),
    ...overrides,
  };
}

type SearchPageMeta = Omit<SearchPage, "type" | "items">;

function pageMeta(overrides: Partial<SearchPageMeta>): SearchPageMeta {
  return {
    classification: createClassification(),
    nextOffset: null,
    capped: false,
    hiddenIds: [],
    state: createCatalogState(),
    ...overrides,
  };
}

export function createTrackSearchPage(
  items: Extract<SearchPage, { type: "track" }>["items"],
  overrides: Partial<SearchPageMeta> = {}
): SearchPage {
  return { type: "track", items, ...pageMeta(overrides) };
}

export function createAlbumSearchPage(
  items: Extract<SearchPage, { type: "album" }>["items"],
  overrides: Partial<SearchPageMeta> = {}
): SearchPage {
  return { type: "album", items, ...pageMeta(overrides) };
}

export function createGenrePageView(overrides: Partial<GenrePageView> = {}): GenrePageView {
  return {
    genre: { id: "152", name: "Rock", images: [] },
    tracks: [],
    albums: [],
    playlists: [],
    artists: [],
    hidden: { tracks: 0, albums: 0 },
    state: createCatalogState(),
    ...overrides,
  };
}
