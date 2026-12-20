import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DetailTarget } from "../../../types";

const api = vi.hoisted(() => {
  const state: {
    identity: Record<string, unknown> | undefined;
    stats: Record<string, unknown> | undefined;
    lidarr: { available: boolean } | undefined;
    playable: boolean | undefined;
  } = { identity: undefined, stats: undefined, lidarr: undefined, playable: undefined };
  return { ...state, statsArgs: vi.fn() };
});

vi.mock("@hooks/api", () => ({ useHasPlayableTracks: () => ({ data: api.playable }) }));

vi.mock("@hooks/api/queries/content-detail", () => ({
  useArtistIdentity: () => ({ data: api.identity }),
  useArtistStats: (args: unknown) => {
    api.statsArgs(args);
    return { data: api.stats };
  },
}));

vi.mock("@hooks/api/queries/useLidarrAvailable", () => ({ useLidarrAvailable: () => ({ data: api.lidarr }) }));

const playback = vi.hoisted(() => ({ playEntity: vi.fn(), startRadio: vi.fn() }));

vi.mock("@hooks/ui/useEntityPlayback", () => ({
  useEntityPlayback: () => ({ playEntity: playback.playEntity, startRadio: playback.startRadio }),
}));

const actions = vi.hoisted(() => ({ requestArtist: vi.fn() }));

vi.mock("../../../ContentDetailActionsContext", () => ({
  useContentDetailActions: () => ({ requestArtist: actions.requestArtist }),
}));

const hero = vi.hoisted(() => ({ props: null as Record<string, unknown> | null }));

vi.mock("../../DetailHero/DetailHero", () => ({
  DetailHero: (props: Record<string, unknown>) => {
    hero.props = props;
    return (
      <div data-testid="hero">
        <button type="button" onClick={props.onRequest as () => void}>
          request
        </button>
        <button type="button" onClick={props.onPlay as () => void}>
          play
        </button>
        <button type="button" onClick={props.onStartRadio as () => void}>
          radio
        </button>
      </div>
    );
  },
}));

vi.mock("../../../widgets", () => ({
  ArtistDiscographyWidget: ({ onSelectAlbum }: { onSelectAlbum: (target: DetailTarget) => void }) => (
    <button
      type="button"
      data-testid="discography"
      onClick={() =>
        onSelectAlbum({ mode: "album", id: "album-9", name: "Discovery", artistName: "Daft Punk", cover: null })
      }
    >
      discography
    </button>
  ),
  ArtistIdentityWidget: () => <div data-testid="identity" />,
  ArtistShowsWidget: ({ catalogArtistId }: { catalogArtistId: string }) => (
    <div data-testid="shows" data-artist={catalogArtistId} />
  ),
  ArtistSupportLinksWidget: ({ catalogArtistId, artistName }: { catalogArtistId: string; artistName: string }) => (
    <div data-testid="support" data-artist={catalogArtistId} data-name={artistName} />
  ),
  ArtistHoldingsWidget: ({ libraryArtistId }: { libraryArtistId: string }) => (
    <div data-testid="holdings" data-artist={libraryArtistId} />
  ),
  ArtistSimilarWidget: ({
    onSelectArtist,
    markedName,
  }: {
    onSelectArtist: (target: DetailTarget) => void;
    markedName?: string;
  }) => (
    <button
      type="button"
      data-testid="similar"
      data-marked={markedName ?? ""}
      onClick={() => onSelectArtist({ mode: "artist", id: "artist-9", name: "Air", artistName: "Air", cover: null })}
    >
      similar
    </button>
  ),
  ArtistStatsWidget: ({ slot }: { slot: string }) => <div data-testid={`stats-${slot}`} />,
  ArtistTopTracksWidget: () => <div data-testid="top-tracks" />,
}));

import { ArtistDetailBody } from "../ArtistDetailBody";

function target(overrides: Partial<DetailTarget> = {}): DetailTarget {
  return { mode: "artist", id: "artist-1", name: "Daft Punk", artistName: "Daft Punk", cover: null, ...overrides };
}

function renderBody(overrides: Partial<DetailTarget> = {}) {
  const onNavigate = vi.fn();
  const onClose = vi.fn();
  render(<ArtistDetailBody target={target(overrides)} onClose={onClose} onNavigate={onNavigate} />);
  return { onNavigate, onClose, user: userEvent.setup() };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.identity = undefined;
  api.stats = undefined;
  api.lidarr = undefined;
  api.playable = true;
  hero.props = null;
});

describe("what the artist page shows", () => {
  it("lays out the top tracks, the identity, the discography and the similar artists", () => {
    renderBody();

    expect(screen.getByTestId("top-tracks")).toBeInTheDocument();
    expect(screen.getByTestId("identity")).toBeInTheDocument();
    expect(screen.getByTestId("discography")).toBeInTheDocument();
    expect(screen.getByTestId("similar")).toBeInTheDocument();
    expect(screen.getByTestId("stats-about")).toBeInTheDocument();
  });

  it("puts the artist's shows before the ways to support them, both for the artist on screen", () => {
    renderBody();

    const shows = screen.getByTestId("shows");
    const support = screen.getByTestId("support");
    expect(shows).toHaveAttribute("data-artist", "artist-1");
    expect(support).toHaveAttribute("data-artist", "artist-1");
    expect(support).toHaveAttribute("data-name", "Daft Punk");
    expect(shows.compareDocumentPosition(support) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("hands the hero an on-tour chip for the artist on screen", () => {
    renderBody();

    expect(hero.props?.badgeSlot).toMatchObject({ props: { catalogArtistId: "artist-1" } });
  });

  it("prefers the picture the catalog returned over the one the caller had", () => {
    api.identity = { image: "/artist.jpg", mbid: "mbid-1", socials: undefined, degraded: undefined };

    renderBody({ cover: "/thumbnail.jpg" });

    expect(hero.props?.cover).toBe("/artist.jpg");
  });

  it("falls back to the caller's picture while the identity is still being fetched", () => {
    renderBody({ cover: "/thumbnail.jpg" });

    expect(hero.props?.cover).toBe("/thumbnail.jpg");
  });

  it("looks the figures up against the identifier the catalog resolved", () => {
    api.identity = { image: null, mbid: "mbid-1" };

    renderBody();

    expect(api.statsArgs).toHaveBeenCalledWith({
      artistName: "Daft Punk",
      mbid: "mbid-1",
      catalogArtistId: "artist-1",
    });
  });

  it("shows the genres the figures came back with", () => {
    api.stats = { genres: ["house", "french touch"] };

    renderBody();

    expect(hero.props?.genres).toEqual(["house", "french touch"]);
  });
});

describe("what the artist page offers", () => {
  it("hides the request button on an instance with no Lidarr to send it to", () => {
    renderBody();

    expect(hero.props?.showRequest).toBe(false);
  });

  it("offers the request once Lidarr is reachable", () => {
    api.lidarr = { available: true };

    renderBody();

    expect(hero.props?.showRequest).toBe(true);
  });

  it("asks for the artist under the picture on screen", async () => {
    api.identity = { image: "/artist.jpg", mbid: null };
    const { user } = renderBody();

    await user.click(screen.getByRole("button", { name: "request" }));

    expect(actions.requestArtist).toHaveBeenCalledWith({ id: "artist-1", name: "Daft Punk", cover: "/artist.jpg" });
  });

  it("plays everything the library holds by the artist", async () => {
    const { user } = renderBody();

    await user.click(screen.getByRole("button", { name: "play" }));

    expect(playback.playEntity).toHaveBeenCalledWith({
      kind: "artist",
      artist: "Daft Punk",
      catalogArtistId: "artist-1",
    });
  });

  it("starts a radio from everything the library holds by the artist", async () => {
    const { user } = renderBody();

    await user.click(screen.getByRole("button", { name: "radio" }));

    expect(playback.startRadio).toHaveBeenCalledWith({
      kind: "artist",
      artist: "Daft Punk",
      catalogArtistId: "artist-1",
    });
  });

  it("plays by name alone when the artist has no catalog id", async () => {
    const { user } = renderBody({ id: "" });

    await user.click(screen.getByRole("button", { name: "play" }));

    expect(playback.playEntity).toHaveBeenCalledWith({ kind: "artist", artist: "Daft Punk" });
  });

  it.each([
    ["play", "playEntity"],
    ["radio", "startRadio"],
  ] as const)("closes the modal once %s has started, and keeps it open when it could not", async (name, source) => {
    const { user, onClose } = renderBody();

    playback[source].mockResolvedValueOnce(false);
    await user.click(screen.getByRole("button", { name }));
    expect(onClose).not.toHaveBeenCalled();

    playback[source].mockResolvedValueOnce(true);
    await user.click(screen.getByRole("button", { name }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("offers neither play nor radio while the library holds nothing playable by the artist", () => {
    api.playable = false;

    renderBody();

    expect(hero.props?.onPlay).toBeUndefined();
    expect(hero.props?.onStartRadio).toBeUndefined();
  });

  it("opens an album out of the discography in the same modal", async () => {
    const { onNavigate, user } = renderBody();

    await user.click(screen.getByTestId("discography"));

    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ mode: "album", id: "album-9" }));
  });

  it("opens a similar artist in the same modal", async () => {
    const { onNavigate, user } = renderBody();

    await user.click(screen.getByTestId("similar"));

    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ mode: "artist", id: "artist-9" }));
  });

  it("shows no library holdings and marks no similar artist outside a review", () => {
    renderBody();

    expect(screen.queryByTestId("holdings")).not.toBeInTheDocument();
    expect(screen.getByTestId("similar")).toHaveAttribute("data-marked", "");
  });

  it.each([0, 1] as const)(
    "under review from side %i, shows what that side holds and marks the other one",
    (current) => {
      renderBody({
        review: {
          sides: [
            { libraryArtistId: "artist-a", catalogArtistId: "artist-1", name: "Álex Ubago" },
            { libraryArtistId: "artist-b", catalogArtistId: "artist-1", name: "Alex Ubago" },
          ],
          current,
        },
      });

      expect(screen.getByTestId("holdings")).toHaveAttribute("data-artist", current === 0 ? "artist-a" : "artist-b");
      expect(screen.getByTestId("similar")).toHaveAttribute("data-marked", current === 0 ? "Alex Ubago" : "Álex Ubago");
    }
  );
});
