import { describe, expect, it, vi } from "vitest";

import { fireEvent, renderWithProviders, screen } from "@test/test-utils";
import {
  createAlbumLibraryState,
  createMusicAlbum,
  createMusicArtist,
  createMusicPlaylist,
  createMusicTrack,
  createTrackLibraryState,
} from "@test/factories";

import { AlbumStateBadge } from "../AlbumStateBadge";
import { CatalogShelf } from "../CatalogShelf";
import { CatalogTrackList } from "../CatalogTrackList";
import { albumStateOf, canRequestTrack } from "../helpers";

const flow = vi.hoisted(() => ({ openForResult: vi.fn(), requestResult: vi.fn() }));

vi.mock("@modules/providers/AuthProvider", () => ({ useAuthContext: () => ({ currentUser: null }) }));

vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => flow,
}));

const owned = createAlbumLibraryState({ inLibrary: true, libraryTrackCount: 10, totalTracks: 10 });

describe("albumStateOf", () => {
  it("returns the state of an album and never of an artist or playlist with the same id", () => {
    const states = { "42": owned };

    expect(albumStateOf(createMusicAlbum({ id: "42" }), states)).toBe(owned);
    expect(albumStateOf(createMusicArtist({ id: "42" }), states)).toBeUndefined();
    expect(albumStateOf(createMusicPlaylist({ id: "42" }), states)).toBeUndefined();
  });
});

describe("canRequestTrack", () => {
  it("allows a request when nothing was asked or the last request ended without the file", () => {
    expect(canRequestTrack(undefined)).toBe(true);
    expect(canRequestTrack(createTrackLibraryState())).toBe(true);
    expect(canRequestTrack(createTrackLibraryState({ status: "failed" }))).toBe(true);
    expect(canRequestTrack(createTrackLibraryState({ status: "cancelled" }))).toBe(true);
  });

  it("withholds a request while one is in flight or done", () => {
    expect(canRequestTrack(createTrackLibraryState({ status: "downloading" }))).toBe(false);
    expect(canRequestTrack(createTrackLibraryState({ status: "complete", inLibrary: true }))).toBe(false);
  });
});

describe("AlbumStateBadge", () => {
  it("counts every song of an owned album as in the library", () => {
    const { container } = renderWithProviders(<AlbumStateBadge state={owned} />);

    expect(container.querySelector('[data-cy="track-count-badge"]')).toHaveTextContent("10/10");
  });

  it("shows how much of a partly owned album the library has", () => {
    const { container } = renderWithProviders(
      <AlbumStateBadge state={createAlbumLibraryState({ libraryTrackCount: 3, totalTracks: 12 })} />
    );

    expect(container.querySelector('[data-cy="track-count-badge"]')).toHaveTextContent("3/12");
  });

  it("draws nothing for an album the library does not have", () => {
    const { container } = renderWithProviders(<AlbumStateBadge state={createAlbumLibraryState()} />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe("CatalogShelf", () => {
  it("draws nothing when it has no items", () => {
    const { container } = renderWithProviders(<CatalogShelf title="Albums" items={[]} albumStates={{}} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("badges an owned album but not an artist that shares its id", () => {
    const { container } = renderWithProviders(
      <CatalogShelf
        title="Mixed"
        items={[createMusicAlbum({ id: "42", name: "Owned" }), createMusicArtist({ id: "42", name: "Someone" })]}
        albumStates={{ "42": owned }}
      />
    );

    expect(container.querySelectorAll('[data-cy="track-count-badge"]')).toHaveLength(1);
  });

  it("opens a tile and offers See all when asked to", () => {
    const onSeeAll = vi.fn();
    renderWithProviders(
      <CatalogShelf title="Albums" items={[createMusicAlbum({ name: "Kid A" })]} albumStates={{}} onSeeAll={onSeeAll} />
    );

    fireEvent.click(screen.getByRole("button", { name: /Kid A/ }));
    fireEvent.click(screen.getByRole("button", { name: "See all" }));

    expect(flow.openForResult).toHaveBeenCalledWith(expect.objectContaining({ name: "Kid A" }));
    expect(onSeeAll).toHaveBeenCalledTimes(1);
  });
});

describe("CatalogTrackList", () => {
  it("offers a request for a new song and a badge without a request for an owned one", () => {
    renderWithProviders(
      <CatalogTrackList
        label="Songs"
        tracks={[createMusicTrack({ id: "new", title: "New" }), createMusicTrack({ id: "have", title: "Have" })]}
        states={{ have: createTrackLibraryState({ inLibrary: true, status: "complete", requestId: "r1" }) }}
      />
    );

    const rows = screen.getAllByRole("listitem");
    expect(rows[0]?.querySelector('[data-cy="catalog-track-request"]')).not.toBeNull();
    expect(rows[1]?.querySelector('[data-cy="catalog-track-request"]')).toBeNull();
    expect(rows[1]).toHaveTextContent("In your library");
  });
});
