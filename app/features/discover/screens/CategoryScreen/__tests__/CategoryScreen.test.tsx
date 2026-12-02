import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GenrePageView } from "@api/__generated__/types";
import { fireEvent, renderWithProviders, screen } from "@test/test-utils";
import {
  createGenrePageView,
  createMusicAlbum,
  createMusicArtist,
  createMusicPlaylist,
  createMusicTrack,
} from "@test/factories";

import { CategoryScreen } from "../CategoryScreen";

const genre = vi.hoisted(() => ({
  data: undefined as GenrePageView | undefined,
  isLoading: false,
  isError: false,
  error: null as unknown,
  refetch: vi.fn(),
  isPlaceholderData: false,
}));

const calls = vi.hoisted(() => ({ args: [] as Array<{ genreId: string; hideOwned: boolean }> }));
const backMock = vi.hoisted(() => vi.fn());
const route = vi.hoisted(() => ({ categoryId: "152" }));

vi.mock("next/navigation", () => ({
  useParams: () => ({ categoryId: route.categoryId }),
  useRouter: () => ({ back: backMock, push: vi.fn() }),
}));

vi.mock(import("@hooks/api"), async (importOriginal) => ({
  ...(await importOriginal()),
  useGenrePage: (genreId: string, hideOwned: boolean) => {
    calls.args.push({ genreId, hideOwned });
    return genre;
  },
}));

vi.mock("@modules/providers/AuthProvider", () => ({ useAuthContext: () => ({ currentUser: null }) }));

vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => ({ openForResult: vi.fn(), requestResult: vi.fn() }),
}));

function tracks(count: number) {
  return Array.from({ length: count }, (_, i) => createMusicTrack({ id: `t${i}`, title: `Song ${i}` }));
}

describe("CategoryScreen", () => {
  beforeEach(() => {
    genre.data = undefined;
    genre.isLoading = false;
    genre.isError = false;
    genre.error = null;
    calls.args = [];
    route.categoryId = "152";
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("asks for the genre in the route", () => {
    genre.data = createGenrePageView();

    renderWithProviders(<CategoryScreen />);

    expect(calls.args[0]).toEqual({ genreId: "152", hideOwned: false });
  });

  it("names the genre from the catalog, not from the address", () => {
    genre.data = createGenrePageView({ genre: { id: "152", name: "Rock", images: [] } });

    renderWithProviders(<CategoryScreen />);

    expect(screen.getByRole("heading", { level: 1, name: "Rock" })).toBeInTheDocument();
  });

  it("shows ten top songs and the rest on demand", () => {
    genre.data = createGenrePageView({ tracks: tracks(14) });

    renderWithProviders(<CategoryScreen />);

    expect(screen.queryByText("Song 10")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show all 14" }));
    expect(screen.getByText("Song 13")).toBeInTheDocument();
  });

  it("draws a shelf for each section that has items and none for an empty one", () => {
    genre.data = createGenrePageView({
      artists: [createMusicArtist({ name: "Foo Fighters" })],
      albums: [createMusicAlbum({ name: "Wasting Light" })],
      playlists: [],
    });

    renderWithProviders(<CategoryScreen />);

    expect(screen.getByRole("heading", { name: "Artists" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Albums" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Playlists" })).not.toBeInTheDocument();
  });

  it("asks the server to hide owned items and says how many it hid", () => {
    genre.data = createGenrePageView({
      playlists: [createMusicPlaylist()],
      hidden: { tracks: 2, albums: 1 },
    });

    renderWithProviders(<CategoryScreen />);
    fireEvent.click(screen.getByRole("switch"));

    expect(calls.args.at(-1)).toEqual({ genreId: "152", hideOwned: true });
    expect(screen.getByText("3 hidden because they are in your library")).toBeInTheDocument();
  });

  it("shows the empty state when the genre has nothing", () => {
    genre.data = createGenrePageView();

    renderWithProviders(<CategoryScreen />);

    expect(screen.getByText("No Content")).toBeInTheDocument();
  });

  it("says everything is already yours when hiding owned items left nothing", () => {
    genre.data = createGenrePageView({ hidden: { tracks: 3, albums: 0 } });

    renderWithProviders(<CategoryScreen />);

    expect(screen.getByText("You have all of these")).toBeInTheDocument();
    expect(screen.queryByText("No Content")).not.toBeInTheDocument();
  });

  it("starts the next genre with nothing hidden and the songs folded", () => {
    genre.data = createGenrePageView({ tracks: tracks(14), playlists: [createMusicPlaylist()] });

    const { rerender } = renderWithProviders(<CategoryScreen />);
    fireEvent.click(screen.getByRole("switch"));
    fireEvent.click(screen.getByRole("button", { name: "Show all 14" }));
    route.categoryId = "153";
    rerender(<CategoryScreen />);

    expect(calls.args.at(-1)).toEqual({ genreId: "153", hideOwned: false });
    expect(screen.queryByText("Song 13")).not.toBeInTheDocument();
  });

  it("says the genre does not exist when the catalog has no such genre", () => {
    genre.isError = true;
    genre.error = { message: "not found", data: { appCode: "CATALOG_ITEM_NOT_FOUND" } };

    renderWithProviders(<CategoryScreen />);

    expect(screen.getByText("Genre not found")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("offers a retry for any other failure", () => {
    genre.isError = true;
    genre.error = new Error("boom");

    renderWithProviders(<CategoryScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(genre.refetch).toHaveBeenCalledTimes(1);
  });

  it("goes back when the back button is pressed", () => {
    genre.data = createGenrePageView();

    renderWithProviders(<CategoryScreen />);
    fireEvent.click(screen.getByRole("button", { name: "Back to Discover" }));

    expect(backMock).toHaveBeenCalledTimes(1);
  });
});
