import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enContentDetail from "@modules/i18n/messages/en/contentDetail.json";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <span data-testid="image" data-src={src} aria-label={alt} />,
}));

import { MINI_HEADER_SCROLL_THRESHOLD } from "../constants";
import { reviewTarget } from "../helpers";
import type { ArtistReview, ContentDetailActions, DetailTarget } from "../types";

const api = vi.hoisted(() => ({
  identity: undefined as { image: string | null } | undefined,
  album: undefined as { cover: string | null } | undefined,
  playlist: undefined as { cover: string | null } | undefined,
  albumArgs: vi.fn(),
  playlistArgs: vi.fn(),
  identityArgs: vi.fn(),
}));

vi.mock("@hooks/api/queries/content-detail", () => ({
  useArtistIdentity: (args: unknown) => {
    api.identityArgs(args);
    return { data: api.identity };
  },
  useAlbumDetail: (args: unknown) => {
    api.albumArgs(args);
    return { data: api.album };
  },
  usePlaylistDetail: (args: unknown) => {
    api.playlistArgs(args);
    return { data: api.playlist };
  },
}));

const bodies = vi.hoisted(() => ({ navigate: null as ((target: DetailTarget) => void) | null }));

vi.mock("../components/ArtistDetailBody", () => ({
  ArtistDetailBody: ({ target, onNavigate }: { target: DetailTarget; onNavigate: (next: DetailTarget) => void }) => {
    bodies.navigate = onNavigate;
    return (
      <div data-testid="artist-body">
        {target.name}
        <input aria-label="field that reverts on Escape" data-escape-reverts="" />
      </div>
    );
  },
}));

vi.mock("../components/LibraryArtistBody", () => ({
  LibraryArtistBody: ({ name, libraryArtistId }: { name: string; libraryArtistId: string }) => (
    <div data-testid="library-artist-body" data-artist={libraryArtistId}>
      {name}
    </div>
  ),
}));

vi.mock("../components/AlbumDetailBody", () => ({
  AlbumDetailBody: ({
    target,
    onNavigate,
    showInLibraryPill,
  }: {
    target: DetailTarget;
    onNavigate: (next: DetailTarget) => void;
    showInLibraryPill: boolean;
  }) => {
    bodies.navigate = onNavigate;
    return (
      <div data-testid="album-body" data-library-pill={String(showInLibraryPill)}>
        {target.name}
      </div>
    );
  },
}));

vi.mock("../components/PlaylistDetailBody", () => ({
  PlaylistDetailBody: ({
    target,
    onClose,
    onOpenWorkshop,
  }: {
    target: DetailTarget;
    onClose: () => void;
    onOpenWorkshop: () => void;
  }) => (
    <div data-testid="playlist-body">
      {target.name}
      <button type="button" onClick={onClose}>
        close from body
      </button>
      <button type="button" onClick={onOpenWorkshop}>
        open workshop
      </button>
    </div>
  ),
}));

vi.mock("../components/PlaylistWorkshop", () => ({
  WorkshopSurface: ({ children }: { children: ReactNode }) => <div data-testid="workshop">{children}</div>,
  PlaylistWorkshop: ({ target, onExit }: { target: DetailTarget; onExit: () => void }) => (
    <div>
      {target.name} workshop
      <button type="button" onClick={onExit}>
        leave workshop
      </button>
    </div>
  ),
}));

import { ContentDetailModal } from "../ContentDetailModal";

function actions(): ContentDetailActions {
  return {
    requestAlbum: vi.fn(),
    requestArtist: vi.fn(),
    requestTrack: vi.fn(),
    requestPlaylist: vi.fn(),
    requestTopTracks: vi.fn(),
  };
}

function target(overrides: Partial<DetailTarget> = {}): DetailTarget {
  return { mode: "album", id: "album-1", name: "Discovery", artistName: "Daft Punk", cover: null, ...overrides };
}

function renderModal(overrides: Partial<DetailTarget> | null = {}) {
  const onClose = vi.fn();
  render(
    <ContentDetailModal
      open
      onClose={onClose}
      target={overrides === null ? null : target(overrides)}
      actions={actions()}
    />
  );
  return { onClose, user: userEvent.setup() };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.identity = undefined;
  api.album = undefined;
  api.playlist = undefined;
  bodies.navigate = null;
  navigation.pathname = "/";
});

describe("the already-in-library badge", () => {
  it.each(["/", "/search"])("is offered where music is discovered (%s)", (pathname) => {
    navigation.pathname = pathname;

    renderModal();

    expect(screen.getByTestId("album-body")).toHaveAttribute("data-library-pill", "true");
  });

  it.each(["/library", "/requests"])("is withheld where the user already sees what they have (%s)", (pathname) => {
    navigation.pathname = pathname;

    renderModal();

    expect(screen.getByTestId("album-body")).toHaveAttribute("data-library-pill", "false");
  });
});

describe("what the modal shows", () => {
  it("shows nothing at all before a target has been chosen", () => {
    const { container } = render(<ContentDetailModal open onClose={vi.fn()} target={null} actions={actions()} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows the album body for an album", () => {
    renderModal();

    expect(screen.getByTestId("album-body")).toHaveTextContent("Discovery");
  });

  it("shows the artist body for an artist", () => {
    renderModal({ mode: "artist", id: "artist-1", name: "Daft Punk" });

    expect(screen.getByTestId("artist-body")).toHaveTextContent("Daft Punk");
  });

  it("shows the playlist body for a playlist", () => {
    renderModal({ mode: "playlist", id: "playlist-1", name: "Summer" });

    expect(screen.getByTestId("playlist-body")).toHaveTextContent("Summer");
  });

  it("names the entry for a screen reader", () => {
    renderModal();

    expect(screen.getByText(enContentDetail.dialogTitle.replace("{{name}}", "Discovery"))).toBeInTheDocument();
  });
});

describe("what the modal fetches", () => {
  it("fetches the album only while an album is on top", () => {
    renderModal();

    expect(api.albumArgs).toHaveBeenCalledWith(expect.objectContaining({ catalogAlbumId: "album-1", enabled: true }));
    expect(api.identityArgs).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }));
  });

  it("fetches the artist identity only while an artist is on top", () => {
    renderModal({ mode: "artist", id: "artist-1", name: "Daft Punk" });

    expect(api.identityArgs).toHaveBeenCalledWith(
      expect.objectContaining({ catalogArtistId: "artist-1", enabled: true })
    );
    expect(api.albumArgs).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }));
  });

  it("fetches a library playlist, which the server holds", () => {
    renderModal({ mode: "playlist", id: "playlist-1", name: "Summer" });

    expect(api.playlistArgs).toHaveBeenCalledWith(expect.objectContaining({ playlistId: "playlist-1", enabled: true }));
  });

  it("does not fetch a playlist whose tracks came with it", () => {
    renderModal({ mode: "playlist", id: "playlist-1", name: "Summer", preloadedTracks: [] });

    expect(api.playlistArgs).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }));
  });

  it("does not fetch a playlist the catalog owns rather than the library", () => {
    renderModal({ mode: "playlist", id: "playlist-1", name: "Summer", playlistSource: "catalog" });

    expect(api.playlistArgs).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }));
  });
});

describe("moving between entries", () => {
  it("offers no way back from the first entry", () => {
    renderModal();

    expect(screen.queryByText(enContentDetail.backFallback)).not.toBeInTheDocument();
  });

  it("names the entry it came from once the listener goes deeper", () => {
    renderModal();

    fireEvent.click(screen.getByTestId("album-body"));
    act(() =>
      bodies.navigate?.({ mode: "artist", id: "artist-1", name: "Daft Punk", artistName: "Daft Punk", cover: null })
    );

    expect(screen.getByTestId("artist-body")).toBeInTheDocument();
    expect(screen.getAllByText("Discovery").length).toBeGreaterThan(0);
  });

  it("goes back to the entry underneath", async () => {
    const { user } = renderModal();
    act(() =>
      bodies.navigate?.({ mode: "artist", id: "artist-1", name: "Daft Punk", artistName: "Daft Punk", cover: null })
    );

    await user.click(screen.getByRole("button", { name: enContentDetail.back.replace("{{name}}", "Discovery") }));

    expect(screen.getByTestId("album-body")).toBeInTheDocument();
  });
});

describe("reviewing a pair of artists", () => {
  const review: ArtistReview = {
    sides: [
      { libraryArtistId: "artist-a", catalogArtistId: "123", name: "Álex Ubago" },
      { libraryArtistId: "artist-b", catalogArtistId: null, name: "Alex Ubago" },
    ],
    current: 0,
  };

  function renderReview(current: 0 | 1) {
    const user = userEvent.setup();
    render(
      <ContentDetailModal open onClose={vi.fn()} target={reviewTarget({ ...review, current })} actions={actions()} />
    );
    return user;
  }

  it("offers no switch for an artist opened outside a review", () => {
    renderModal({ mode: "artist", id: "artist-1", name: "Daft Punk" });

    expect(screen.queryByText(enContentDetail.review.reviewing)).not.toBeInTheDocument();
  });

  it("shows the catalog page of the side with a catalog id, under the switch", () => {
    renderReview(0);

    expect(screen.getByText(enContentDetail.review.reviewing)).toBeInTheDocument();
    expect(screen.getByTestId("artist-body")).toHaveTextContent("Álex Ubago");
    expect(screen.queryByTestId("library-artist-body")).not.toBeInTheDocument();
  });

  it("shows only what the library holds for the side with no catalog page", () => {
    renderReview(1);

    expect(screen.getByTestId("library-artist-body")).toHaveAttribute("data-artist", "artist-b");
    expect(screen.queryByTestId("artist-body")).not.toBeInTheDocument();
  });

  it("swaps to the other artist in place, leaving no step to go back to", async () => {
    const user = renderReview(0);

    await user.click(screen.getByRole("button", { name: /^Alex Ubago/ }));

    expect(screen.getByTestId("library-artist-body")).toHaveAttribute("data-artist", "artist-b");
    expect(screen.queryByTestId("artist-body")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Alex Ubago/ })).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.queryByRole("button", { name: enContentDetail.back.replace("{{name}}", "Álex Ubago") })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Álex Ubago/ }));

    expect(screen.getByTestId("artist-body")).toHaveTextContent("Álex Ubago");
  });

  it("drops the switch on an album reached from the artist under review, and goes back to the review", async () => {
    const user = renderReview(0);

    act(() =>
      bodies.navigate?.({
        mode: "album",
        id: "album-9",
        name: "Sin miedo a nada",
        artistName: "Álex Ubago",
        cover: null,
      })
    );

    expect(screen.getByTestId("album-body")).toBeInTheDocument();
    expect(screen.queryByText(enContentDetail.review.reviewing)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: enContentDetail.back.replace("{{name}}", "Álex Ubago") }));

    expect(screen.getByText(enContentDetail.review.reviewing)).toBeInTheDocument();
    expect(screen.getByTestId("artist-body")).toHaveTextContent("Álex Ubago");
  });
});

describe("the sticky header", () => {
  function scrollingShell(): HTMLElement {
    const shell = document.querySelector("[data-testid=album-body]")?.parentElement;
    if (!(shell instanceof HTMLElement)) throw new Error("the modal rendered no scrolling shell");
    return shell;
  }

  function miniHeader(): HTMLElement {
    const named = screen.getAllByText("Discovery").map((node) => node.closest("[aria-hidden]"));
    const bar = named.find((node) => node !== null);
    if (!(bar instanceof HTMLElement)) throw new Error("the modal rendered no mini header");
    return bar;
  }

  it("comes forward once the listener has scrolled past the hero", () => {
    renderModal();

    fireEvent.scroll(scrollingShell(), { target: { scrollTop: MINI_HEADER_SCROLL_THRESHOLD + 1 } });

    expect(miniHeader()).toHaveAttribute("aria-hidden", "false");
  });

  it("stays out of the way while the hero is still on screen", () => {
    renderModal();

    fireEvent.scroll(scrollingShell(), { target: { scrollTop: MINI_HEADER_SCROLL_THRESHOLD - 1 } });

    expect(miniHeader()).toHaveAttribute("aria-hidden", "true");
  });

  it("is out of the way before the listener has scrolled at all", () => {
    renderModal();

    expect(miniHeader()).toHaveAttribute("aria-hidden", "true");
  });

  it("goes back out of the way when the listener scrolls up again", () => {
    renderModal();
    const shell = scrollingShell();
    fireEvent.scroll(shell, { target: { scrollTop: MINI_HEADER_SCROLL_THRESHOLD + 1 } });

    fireEvent.scroll(shell, { target: { scrollTop: 0 } });

    expect(miniHeader()).toHaveAttribute("aria-hidden", "true");
  });
});

describe("closing the modal", () => {
  it("opens on the entry itself, so its first control opens no tooltip and one Escape closes it", async () => {
    const onClose = vi.fn();
    render(
      <ContentDetailModal
        open
        onClose={onClose}
        target={target({ mode: "playlist", id: "playlist-1", name: "Summer" })}
        actions={actions()}
      />
    );
    const shell = screen.getByTestId("playlist-body").parentElement;

    await waitFor(() => expect(shell).toHaveFocus());
    expect(screen.getByRole("button", { name: "close from body" })).not.toHaveFocus();

    await userEvent.setup().keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("leaves an Escape pressed in a field that reverts on Escape to that field, and stays open", async () => {
    const { onClose, user } = renderModal({ mode: "artist", id: "artist-1", name: "Daft Punk" });

    await user.click(screen.getByRole("textbox", { name: "field that reverts on Escape" }));
    await user.keyboard("{Escape}");

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByTestId("artist-body")).toBeInTheDocument();
  });

  it("gives focus back to whatever opened it once it closes", async () => {
    const opener = document.createElement("button");
    document.body.appendChild(opener);
    opener.focus();
    const detail = (open: boolean) => (
      <ContentDetailModal
        open={open}
        onClose={vi.fn()}
        target={target({ mode: "playlist", id: "playlist-1", name: "Summer" })}
        actions={actions()}
      />
    );
    const { rerender } = render(detail(true));
    await waitFor(() => expect(opener).not.toHaveFocus());

    rerender(detail(false));

    await waitFor(() => expect(opener).toHaveFocus());
    opener.remove();
  });

  it("tells the caller when the body asks to close", async () => {
    const onClose = vi.fn();
    render(
      <ContentDetailModal
        open
        onClose={onClose}
        target={target({ mode: "playlist", id: "playlist-1", name: "Summer" })}
        actions={actions()}
      />
    );

    await userEvent.setup().click(screen.getByRole("button", { name: "close from body" }));

    expect(onClose).toHaveBeenCalled();
  });
});

describe("the playlist workshop and the page under it", () => {
  const detail = (onClose: () => void) => (
    <ContentDetailModal
      open
      onClose={onClose}
      target={target({ mode: "playlist", id: "playlist-1", name: "Summer" })}
      actions={actions()}
    />
  );

  it("closes with the modal when the listener goes to another page while it is open", async () => {
    navigation.pathname = "/library";
    const onClose = vi.fn();
    const { rerender } = render(detail(onClose));
    await userEvent.setup().click(screen.getByRole("button", { name: "open workshop" }));
    expect(screen.getByTestId("workshop")).toHaveTextContent("Summer workshop");
    expect(onClose).not.toHaveBeenCalled();

    navigation.pathname = "/settings";
    rerender(detail(onClose));

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("leaves the modal open when the page changes while the workshop is not open", async () => {
    navigation.pathname = "/library";
    const onClose = vi.fn();
    const { rerender } = render(detail(onClose));

    navigation.pathname = "/settings";
    rerender(detail(onClose));
    await act(async () => undefined);

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByTestId("playlist-body")).toBeInTheDocument();
  });

  it("opens straight into the workshop when asked to, and leaving it closes the modal", async () => {
    const { onClose, user } = renderModal({ mode: "playlist", id: "playlist-1", name: "Summer", openWorkshop: true });

    expect(screen.getByTestId("workshop")).toHaveTextContent("Summer workshop");
    expect(screen.queryByTestId("playlist-body")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "leave workshop" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("goes back to the playlist when the workshop was opened from it", async () => {
    const { onClose, user } = renderModal({ mode: "playlist", id: "playlist-1", name: "Summer" });

    await user.click(screen.getByRole("button", { name: "open workshop" }));
    await user.click(screen.getByRole("button", { name: "leave workshop" }));

    expect(screen.getByTestId("playlist-body")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("stays open when the workshop is opened on a page reached after the modal was mounted", async () => {
    navigation.pathname = "/library";
    const onClose = vi.fn();
    const { rerender } = render(detail(onClose));
    navigation.pathname = "/";
    rerender(detail(onClose));
    await act(async () => undefined);

    await userEvent.setup().click(screen.getByRole("button", { name: "open workshop" }));
    await act(async () => undefined);

    expect(screen.getByTestId("workshop")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
