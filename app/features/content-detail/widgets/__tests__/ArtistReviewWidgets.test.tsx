import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import "@test/mocks/next.mock";
import enContentDetail from "@modules/i18n/messages/en/contentDetail.json";

import type { ArtistReview } from "../../types";

interface HeldAlbum {
  id: string;
  name: string;
  releaseDate: string;
  cover: string | null;
  songCount: number;
}

interface HeldSong {
  id: string;
  title: string;
  albumName: string;
  durationMs: number;
}

const api = vi.hoisted(() => ({
  holdings: undefined as { albums: HeldAlbum[]; songs: HeldSong[] } | undefined,
  holdingsLoading: false,
  holdingsError: false,
  holdingsArgs: vi.fn(),
  identityArgs: vi.fn(),
  images: {} as Record<string, string>,
}));

vi.mock("@hooks/api/queries/useArtistHoldings", () => ({
  useArtistHoldings: (artistId: string) => {
    api.holdingsArgs(artistId);
    return {
      data: api.holdings,
      isLoading: api.holdingsLoading,
      isError: api.holdingsError,
      error: api.holdingsError ? new Error("boom") : null,
    };
  },
}));

vi.mock("@hooks/api/queries/content-detail", () => ({
  useArtistIdentity: (args: { catalogArtistId: string; artistName: string }) => {
    api.identityArgs(args);
    const image = api.images[args.artistName];
    return { data: image === undefined ? undefined : { image, catalogFans: null } };
  },
}));

import { ArtistHoldingsWidget } from "../ArtistHoldingsWidget";
import { ArtistReviewSwitchWidget } from "../ArtistReviewSwitchWidget";

const copy = enContentDetail;

function album(id: string, overrides: Partial<HeldAlbum> = {}): HeldAlbum {
  return { id, name: `Album ${id}`, releaseDate: "2005-03-01", cover: null, songCount: 2, ...overrides };
}

function song(id: string, overrides: Partial<HeldSong> = {}): HeldSong {
  return { id, title: `Song ${id}`, albumName: "Album 1", durationMs: 185000, ...overrides };
}

function review(current: 0 | 1 = 0): ArtistReview {
  return {
    sides: [
      { libraryArtistId: "artist-a", catalogArtistId: "123", name: "Álex Ubago" },
      { libraryArtistId: "artist-b", catalogArtistId: null, name: "Alex Ubago" },
    ],
    current,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.holdings = { albums: [album("1")], songs: [song("10")] };
  api.holdingsLoading = false;
  api.holdingsError = false;
  api.images = {};
});

describe("ArtistHoldingsWidget", () => {
  it("asks for what the library artist holds, by its library id", () => {
    render(<ArtistHoldingsWidget libraryArtistId="artist-b" />);

    expect(api.holdingsArgs).toHaveBeenCalledWith("artist-b");
    expect(screen.getByText(copy.sections.holdings)).toBeInTheDocument();
  });

  it("counts songs and albums in the singular and the plural", () => {
    const { rerender } = render(<ArtistHoldingsWidget libraryArtistId="artist-a" />);
    expect(screen.getByText("1 song, 1 album")).toBeInTheDocument();

    api.holdings = { albums: [album("1"), album("2")], songs: [song("10"), song("11"), song("12")] };
    rerender(<ArtistHoldingsWidget libraryArtistId="artist-b" />);

    expect(screen.getByText("3 songs, 2 albums")).toBeInTheDocument();
  });

  it("shows each album with its year and its own song count, and each song with its album and length", () => {
    api.holdings = {
      albums: [
        album("1", { name: "Sin miedo a nada", songCount: 1 }),
        album("2", { name: "Fantasía", releaseDate: "" }),
      ],
      songs: [song("10", { title: "Sin miedo a nada", albumName: "Sin miedo a nada", durationMs: 245000 })],
    };

    render(<ArtistHoldingsWidget libraryArtistId="artist-a" />);

    expect(screen.getByText("2005 · 1 song")).toBeInTheDocument();
    expect(screen.getByText("Fantasía")).toBeInTheDocument();
    expect(screen.getByText("2 songs")).toBeInTheDocument();
    expect(screen.getByText("4:05")).toBeInTheDocument();
    expect(screen.getByText(copy.holdings.songs)).toBeInTheDocument();
  });

  it("shows eight albums and eight songs and says how many more there are", () => {
    api.holdings = {
      albums: Array.from({ length: 11 }, (_, index) => album(String(index))),
      songs: Array.from({ length: 9 }, (_, index) => song(String(100 + index))),
    };

    render(<ArtistHoldingsWidget libraryArtistId="artist-a" />);

    expect(screen.getAllByText(/^Album \d+$/)).toHaveLength(8);
    expect(screen.getByText("and 3 more")).toBeInTheDocument();
    expect(screen.getByText("and 1 more")).toBeInTheDocument();
    expect(screen.queryByText("Song 108")).not.toBeInTheDocument();
  });

  it("says when the artist holds nothing", () => {
    api.holdings = { albums: [], songs: [] };

    render(<ArtistHoldingsWidget libraryArtistId="artist-a" />);

    expect(screen.getByText(copy.holdings.empty)).toBeInTheDocument();
    expect(screen.queryByText(copy.holdings.songs)).not.toBeInTheDocument();
  });

  it("says it failed rather than that the artist holds nothing", () => {
    api.holdings = undefined;
    api.holdingsError = true;

    render(<ArtistHoldingsWidget libraryArtistId="artist-a" />);

    expect(screen.getByText(copy.loadFailed)).toBeInTheDocument();
    expect(screen.queryByText(copy.holdings.empty)).not.toBeInTheDocument();
  });
});

describe("ArtistReviewSwitchWidget", () => {
  it("names both artists and marks the one shown", () => {
    render(<ArtistReviewSwitchWidget review={review(1)} onSwitch={vi.fn()} />);

    expect(screen.getByText(copy.review.reviewing)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: copy.review.switchLabel })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Álex Ubago/ })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: /^Alex Ubago/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("asks for each artist's photo by its catalog id, or by name alone when it has none", () => {
    api.images = { "Álex Ubago": "https://cdn.example/alex.jpg" };

    render(<ArtistReviewSwitchWidget review={review()} onSwitch={vi.fn()} />);

    expect(api.identityArgs).toHaveBeenCalledWith({ catalogArtistId: "123", artistName: "Álex Ubago" });
    expect(api.identityArgs).toHaveBeenCalledWith({ catalogArtistId: "", artistName: "Alex Ubago" });
  });

  it.each([0, 1] as const)("swaps to the other artist from side %i", async (current) => {
    const user = userEvent.setup();
    const onSwitch = vi.fn();
    render(<ArtistReviewSwitchWidget review={review(current)} onSwitch={onSwitch} />);

    await user.click(screen.getByRole("button", { name: current === 0 ? /^Alex Ubago/ : /^Álex Ubago/ }));

    expect(onSwitch).toHaveBeenCalledWith({ ...review(), current: current === 0 ? 1 : 0 });
  });

  it("does nothing when the artist already shown is picked again", async () => {
    const user = userEvent.setup();
    const onSwitch = vi.fn();
    render(<ArtistReviewSwitchWidget review={review(0)} onSwitch={onSwitch} />);

    await user.click(screen.getByRole("button", { name: /^Álex Ubago/ }));

    expect(onSwitch).not.toHaveBeenCalled();
  });
});
