import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

  it("offers the stores and the import row, and no other control", () => {
    api.album = { links: [BANDCAMP], pending: false };
    renderAlbum();

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toHaveAccessibleName(/Already bought it\?/);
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

  it("shows links only, with no button in the section", () => {
    api.artist = { links: [{ ...BANDCAMP, kind: "artist" }], pending: false };

    renderArtist();

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows three links with the Bandcamp search among them and hides the rest behind Show more", async () => {
    const stores: PurchaseLink[] = ["7digital", "Beatport", "cdjapan.co.jp"].map((label) => ({
      store: "other",
      label,
      url: `https://${label}.example/artist`,
      kind: "artist",
    }));
    api.artist = { links: [...stores, WEBSITE, { ...SEARCH, kind: "search" }], pending: false };
    const user = userEvent.setup();
    renderArtist();

    const shown = () =>
      within(screen.getByRole("list"))
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"));
    expect(shown()).toEqual([stores[0].url, stores[1].url, SEARCH.url]);

    await user.click(screen.getByRole("button", { name: "Show more (2)" }));
    expect(shown()).toEqual([...stores.map((store) => store.url), WEBSITE.url, SEARCH.url]);

    await user.click(screen.getByRole("button", { name: "Show less" }));
    expect(shown()).toHaveLength(3);
  });

  it("leaves the section out for an artist with no known page", () => {
    api.artist = { links: [], pending: false };

    renderArtist();

    expect(screen.queryByRole("heading", { name: "Support the artist" })).not.toBeInTheDocument();
  });
});
