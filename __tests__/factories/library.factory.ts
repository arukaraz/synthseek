import { vi } from "vitest";

import { VIEW_CONFIG } from "@features/library/constants";
import type { LibraryUrlController } from "@features/library/hooks/useLibraryUrlState";
import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import type { LibraryViewShell } from "@features/library/types";

export const createLibraryShell = (overrides: Partial<LibraryViewShell> = {}): LibraryViewShell => ({
  filtersOpen: false,
  onFiltersOpenChange: vi.fn(),
  onViewChange: vi.fn(),
  onShowArtistTracks: vi.fn(),
  density: "comfortable",
  onDensityChange: vi.fn(),
  phone: false,
  admin: false,
  selectMode: false,
  onSelectModeChange: vi.fn(),
  defaultView: "tracks",
  onSetDefaultView: vi.fn(),
  ...overrides,
});

export const createLibraryController = (overrides: Partial<LibraryUrlController> = {}): LibraryUrlController => ({
  view: "tracks",
  config: VIEW_CONFIG.tracks,
  search: "",
  sort: "recent",
  direction: undefined,
  effectiveDirection: "desc",
  filters: {},
  facetSearch: {},
  setTab: vi.fn(),
  setSearch: vi.fn(),
  setSort: vi.fn(),
  setDir: vi.fn(),
  setFilterValues: vi.fn(),
  setOrphan: vi.fn(),
  setFacetSearch: vi.fn(),
  clearFilters: vi.fn(),
  showArtistTracks: vi.fn(),
  holdView: vi.fn(),
  ...overrides,
});

let stationCounter = 0;

export const createRadioStation = (overrides: Partial<RadioStation> = {}): RadioStation => {
  stationCounter += 1;
  return {
    id: `station-${stationCounter}`,
    name: `Station ${stationCounter}`,
    streamUrl: `https://stream.example.com/${stationCounter}`,
    homepageUrl: null,
    codec: null,
    bitrateKbps: null,
    tags: [],
    country: null,
    fromDirectory: false,
    addedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
};
