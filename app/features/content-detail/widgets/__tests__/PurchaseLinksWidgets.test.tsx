import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enContentDetail from "@modules/i18n/messages/en/contentDetail.json";

import type { PurchaseLink } from "../../components/PurchaseLinks/types";

interface LinksAnswer {
  links: PurchaseLink[];
  pending: boolean;
}

const api = vi.hoisted(() => ({
  album: undefined as LinksAnswer | undefined,
  albumLoading: false,
  albumArgs: vi.fn(),
  artist: undefined as LinksAnswer | undefined,
  artistLoading: false,
  artistArgs: vi.fn(),
}));

vi.mock("@hooks/api/queries/content-detail", () => ({
  useAlbumPurchaseLinks: (args: unknown) => {
    api.albumArgs(args);
    return { data: api.album, isLoading: api.albumLoading };
  },
  useArtistSupportLinks: (args: unknown) => {
    api.artistArgs(args);
    return { data: api.artist, isLoading: api.artistLoading };
  },
}));

vi.mock("@features/drop-import", () => ({
  DropImportModal: ({ open }: { open: boolean }) => (open ? <div role="dialog" aria-label="import files" /> : null),
}));

import { AlbumPurchaseLinksWidget } from "../AlbumPurchaseLinksWidget";
import { ArtistSupportLinksWidget } from "../ArtistSupportLinksWidget";

const BANDCAMP: PurchaseLink = {
  store: "bandcamp",
  label: "Bandcamp",
  url: "https://artist.bandcamp.com/album/discovery",
  kind: "album",
};
const QOBUZ: PurchaseLink = { store: "qobuz", label: "Qobuz", url: "https://www.qobuz.com/album/x", kind: "album" };
const SEARCH: PurchaseLink = {
  store: "bandcamp",
  label: "Bandcamp",
  url: "https://bandcamp.com/search?q=discovery",
  kind: "search",
};
const WEBSITE: PurchaseLink = { store: "other", label: "daftpunk.com", url: "https://daftpunk.com", kind: "website" };

function sectionOf(heading: string): HTMLElement {
  const section = screen.getByRole("heading", { name: heading }).closest("section");
  if (!(section instanceof HTMLElement)) throw new Error(`no section holds the heading ${heading}`);
  return section;
}

beforeEach(() => {
  vi.clearAllMocks();
  api.album = undefined;
  api.albumLoading = false;
  api.artist = undefined;
  api.artistLoading = false;
});

describe("where to buy an album", () => {
  function renderAlbum() {
    render(<AlbumPurchaseLinksWidget catalogAlbumId="album-1" />);
    return userEvent.setup();
  }

  it("asks for the links of the album it was given", () => {
    renderAlbum();

    expect(api.albumArgs).toHaveBeenCalledWith({ catalogAlbumId: "album-1" });
  });

  it("lists the stores in the order the server gives, each opening in a new tab", () => {
    api.album = { links: [BANDCAMP, QOBUZ], pending: false };

    renderAlbum();

    const links = within(screen.getByRole("list")).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([BANDCAMP.url, QOBUZ.url]);
    expect(links[0]).toHaveTextContent("Bandcamp");
    expect(links[0]).toHaveTextContent("Album page");
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("labels a link that only searches as a search", () => {
    api.album = { links: [QOBUZ, SEARCH], pending: false };

    renderAlbum();

    expect(screen.getByRole("link", { name: /Search on Bandcamp.*Search results/ })).toHaveAttribute(
      "href",
      SEARCH.url
    );
  });

  it("explains the order on request, from the text link or the section's button, and hides it again", async () => {
    api.album = { links: [BANDCAMP], pending: false };
    const user = renderAlbum();

    expect(screen.queryByText(enContentDetail.purchase.order)).not.toBeInTheDocument();
    const toggles = screen.getAllByRole("button", { name: "Why this order" });
    expect(toggles).toHaveLength(2);

    await user.click(toggles[1] ?? toggles[0]!);
    expect(screen.getByText(enContentDetail.purchase.order)).toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Why this order" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.click(toggle);
    expect(screen.queryByText(enContentDetail.purchase.order)).not.toBeInTheDocument();
  });

  it("opens the file import from the row for someone who already bought it", async () => {
    api.album = { links: [BANDCAMP], pending: false };
    const user = renderAlbum();

    expect(screen.queryByRole("dialog", { name: "import files" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Already bought it\?.*Add the files to your library/ }));

    expect(screen.getByRole("dialog", { name: "import files" })).toBeInTheDocument();
  });

  it("holds a placeholder while the server is still looking the stores up", () => {
    api.album = { links: [], pending: true };

    renderAlbum();

    expect(screen.getByRole("heading", { name: "Where to buy" })).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Already bought it/ })).not.toBeInTheDocument();
  });

  it("leaves the section out when no store carries the album", () => {
    api.album = { links: [], pending: false };

    renderAlbum();

    expect(screen.queryByRole("heading", { name: "Where to buy" })).not.toBeInTheDocument();
  });
});

describe("supporting an artist", () => {
  function renderArtist() {
    render(<ArtistSupportLinksWidget catalogArtistId="artist-1" artistName="Daft Punk" />);
  }

  it("asks for the links of the artist it was given, by id and name", () => {
    renderArtist();

    expect(api.artistArgs).toHaveBeenCalledWith({ catalogArtistId: "artist-1", artistName: "Daft Punk" });
  });

  it("lists the artist's store pages and their own site, with no import row", () => {
    api.artist = { links: [{ ...BANDCAMP, kind: "artist" }, WEBSITE], pending: false };

    renderArtist();

    expect(screen.getByRole("heading", { name: "Support the artist" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Bandcamp.*Artist page/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Official website.*daftpunk\.com/ })).toHaveAttribute(
      "href",
      "https://daftpunk.com"
    );
    expect(screen.queryByRole("button", { name: /Already bought it/ })).not.toBeInTheDocument();
  });

  it("gives each section on one page a note of its own for its button to control", async () => {
    api.album = { links: [BANDCAMP], pending: false };
    api.artist = { links: [{ ...BANDCAMP, kind: "artist" }], pending: false };
    const user = userEvent.setup();
    render(
      <>
        <AlbumPurchaseLinksWidget catalogAlbumId="album-1" />
        <ArtistSupportLinksWidget catalogArtistId="artist-1" artistName="Daft Punk" />
      </>
    );
    const album = within(sectionOf("Where to buy"));
    const artist = within(sectionOf("Support the artist"));

    await user.click(album.getAllByRole("button", { name: "Why this order" })[0]!);
    await user.click(artist.getAllByRole("button", { name: "Why this order" })[0]!);

    const albumNote = album.getByText(enContentDetail.purchase.order);
    const artistNote = artist.getByText(enContentDetail.purchase.order);
    expect(albumNote.id).not.toBe(artistNote.id);
    expect(album.getByRole("button", { name: "Why this order" })).toHaveAttribute("aria-controls", albumNote.id);
    expect(artist.getByRole("button", { name: "Why this order" })).toHaveAttribute("aria-controls", artistNote.id);
  });

  it("leaves the section out for an artist with no known page", () => {
    api.artist = { links: [], pending: false };

    renderArtist();

    expect(screen.queryByRole("heading", { name: "Support the artist" })).not.toBeInTheDocument();
  });
});
