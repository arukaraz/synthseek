import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import "@test/mocks/next.mock";
import enContentDetail from "@modules/i18n/messages/en/contentDetail.json";

interface DiscographyAlbum {
  externalId: string;
  title: string;
  releaseYear: number | null;
  releaseDate: string | null;
  image: string | null;
  inLibrary: boolean;
  libraryTrackCount: number;
  totalTracks: number;
  fans: number | null;
  origin: "catalog" | "library";
}

interface SimilarArtist {
  catalogArtistId: string | null;
  name: string;
  image: string | null;
}

const api = vi.hoisted(() => ({
  discography: undefined as { groups: { recordType: string; albums: DiscographyAlbum[] }[] } | undefined,
  discographyLoading: false,
  discographyArgs: vi.fn(),
  similar: undefined as SimilarArtist[] | undefined,
  similarLoading: false,
  similarArgs: vi.fn(),
}));

vi.mock("@hooks/api/queries/content-detail", () => ({
  useArtistDiscography: (args: unknown) => {
    api.discographyArgs(args);
    return { data: api.discography, isLoading: api.discographyLoading };
  },
  useArtistSimilar: (args: unknown) => {
    api.similarArgs(args);
    return { data: api.similar, isLoading: api.similarLoading };
  },
}));

import { ArtistDiscographyWidget } from "../ArtistDiscographyWidget";
import { ArtistSimilarWidget } from "../ArtistSimilarWidget";
import { MoreFromArtistWidget } from "../MoreFromArtistWidget";

function album(
  externalId: string,
  title: string,
  releaseYear: number | null = 2001,
  libraryTrackCount = 0
): DiscographyAlbum {
  return {
    externalId,
    title,
    releaseYear,
    releaseDate: releaseYear === null ? null : `${releaseYear}-01-01`,
    image: null,
    inLibrary: false,
    libraryTrackCount,
    totalTracks: 10,
    fans: null,
    origin: "catalog",
  };
}

function searchField(): HTMLElement {
  const field = screen.getByRole("searchbox", { hidden: true }).closest("label");
  if (field === null) throw new Error("the discography search field is not rendered");
  return field;
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  api.discography = undefined;
  api.discographyLoading = false;
  api.similar = undefined;
  api.similarLoading = false;
  Element.prototype.scrollBy = vi.fn();
});

describe("the discography", () => {
  function renderDiscography() {
    const onSelectAlbum = vi.fn();
    render(<ArtistDiscographyWidget catalogArtistId="artist-1" artistName="Daft Punk" onSelectAlbum={onSelectAlbum} />);
    return { onSelectAlbum, user: userEvent.setup() };
  }

  it("says the artist has no releases rather than showing an empty rail", () => {
    api.discography = { groups: [] };

    renderDiscography();

    expect(screen.getByText(enContentDetail.empty.discography)).toBeInTheDocument();
  });

  it("lists the releases of the group it opens on", () => {
    api.discography = { groups: [{ recordType: "album", albums: [album("a1", "Discovery")] }] };

    renderDiscography();

    expect(screen.getByText("Discovery")).toBeInTheDocument();
  });

  it("gives each release its year and its kind under the title", () => {
    api.discography = {
      groups: [{ recordType: "compilation", albums: [album("c1", "The Collection", 2010), album("c2", "Hits", null)] }],
    };

    renderDiscography();

    expect(screen.getByText("2010 • Compilation")).toBeInTheDocument();
    expect(screen.getByText("Compilation")).toBeInTheDocument();
  });

  it("asks for the discography under the artist's name as well as its id", () => {
    api.discography = { groups: [] };

    renderDiscography();

    expect(api.discographyArgs).toHaveBeenCalledWith({ catalogArtistId: "artist-1", artistName: "Daft Punk" });
  });

  it("draws no tabs, and offers each kind of release with its count in the menu's Type column", async () => {
    api.discography = {
      groups: [
        { recordType: "album", albums: [album("a1", "Discovery")] },
        { recordType: "single", albums: [album("s1", "One More Time"), album("s2", "Aerodynamic")] },
      ],
    };
    const { user } = renderDiscography();

    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Albums · Release date/ }));

    const type = within(await screen.findByRole("group", { name: "Type" }));
    expect(type.getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual(["Albums1", "Singles2"]);
  });

  it("switches the grid to the kind the listener picked in the menu", async () => {
    api.discography = {
      groups: [
        { recordType: "album", albums: [album("a1", "Discovery")] },
        { recordType: "single", albums: [album("s1", "One More Time")] },
      ],
    };
    const { user } = renderDiscography();

    await user.click(screen.getByRole("button", { name: /Albums · Release date/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: /Singles/ }));

    expect(screen.getByText("One More Time")).toBeInTheDocument();
    expect(screen.queryByText("Discovery")).not.toBeInTheDocument();
  });

  it("sums up the kind shown, and keeps only what the library holds under In library, remembered for the next artist", async () => {
    api.discography = {
      groups: [
        {
          recordType: "album",
          albums: [
            album("a1", "Discovery", 2001, 4),
            album("a2", "Homework", 1997),
            album("a3", "Human After All", 2005, 1),
          ],
        },
      ],
    };
    const { user } = renderDiscography();

    expect(screen.getByText("3 albums · 2 in library")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Albums · Release date/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: /In library/ }));

    expect(screen.getByText("2 of 3 albums")).toBeInTheDocument();
    expect(screen.queryByText("Homework")).not.toBeInTheDocument();
    expect(screen.getByText("Discovery")).toBeInTheDocument();
    expect(window.localStorage.getItem("synthseek.discography.filter")).toBe("inLibrary");
  });

  it("says when the filter leaves nothing, and offers to show everything again", async () => {
    window.localStorage.setItem("synthseek.discography.filter", "complete");
    api.discography = { groups: [{ recordType: "album", albums: [album("a1", "Discovery", 2001, 4)] }] };
    const { user } = renderDiscography();

    expect(screen.getByText("Nothing in Albums is complete in your library yet.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show all" }));

    expect(screen.getByText("Discovery")).toBeInTheDocument();
  });

  it("searches every kind of release whatever Type and Filter say, and closing the search brings the view back", async () => {
    window.localStorage.setItem("synthseek.discography.filter", "complete");
    api.discography = {
      groups: [
        { recordType: "album", albums: [album("a1", "Discovery", 2001), album("a2", "Homework", 1997)] },
        { recordType: "single", albums: [album("s1", "Da Funk", 1995)] },
      ],
    };
    const { user } = renderDiscography();

    await user.click(screen.getByRole("button", { name: "Search the discography" }));
    await user.type(screen.getByRole("searchbox", { name: "Search the discography" }), "da funk");

    expect(screen.getByText("1 match for “da funk”")).toBeInTheDocument();
    expect(screen.getByText("Da Funk")).toBeInTheDocument();
    expect(screen.getByText("1995 • Single")).toBeInTheDocument();
    expect(screen.queryByText("Discovery")).not.toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "1997");
    expect(screen.getByText("Homework")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox"), "x");
    expect(screen.getByText("Nothing in this discography matches “1997x”.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close the search" }));
    expect(searchField()).toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Search the discography" })).toHaveFocus();
    expect(screen.getByText("Nothing in Albums is complete in your library yet.")).toBeInTheDocument();
  });

  it("closes the search with Escape and hands the keyboard back to the magnifier", async () => {
    api.discography = { groups: [{ recordType: "album", albums: [album("a1", "Discovery")] }] };
    const { user } = renderDiscography();

    await user.click(screen.getByRole("button", { name: "Search the discography" }));
    expect(screen.getByRole("searchbox")).toHaveAttribute("data-escape-reverts");
    await user.type(screen.getByRole("searchbox"), "zzz{Escape}");

    expect(searchField()).toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Search the discography" })).toHaveFocus();
    expect(screen.getByText("Discovery")).toBeInTheDocument();
  });

  it("opens the field to the right of the menu, between it and the magnifier", async () => {
    api.discography = { groups: [{ recordType: "album", albums: [album("a1", "Discovery")] }] };
    const { user } = renderDiscography();

    await user.click(screen.getByRole("button", { name: "Search the discography" }));

    const menu = screen.getByRole("button", { name: /Albums/ });
    const toggle = screen.getByRole("button", { name: "Close the search" });
    const field = searchField();
    expect(field).not.toHaveAttribute("inert");
    expect(menu.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(field.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("gives fans under Popularity only to the releases the catalog counted, and year and kind to the library's own", () => {
    window.localStorage.setItem("synthseek.discography.sort", "popularity");
    api.discography = {
      groups: [
        {
          recordType: "album",
          albums: [
            { ...album("a1", "Discovery", 2001), fans: 900 },
            { ...album("library:own", "Own Rip", 2004), origin: "library" },
          ],
        },
      ],
    };

    renderDiscography();

    expect(screen.getByText("2001 • 900 fans")).toBeInTheDocument();
    expect(screen.getByText("2004 • Album")).toBeInTheDocument();
  });

  it("opens the release the listener chose, carrying the artist with it", async () => {
    api.discography = { groups: [{ recordType: "album", albums: [album("a1", "Discovery")] }] };
    const { onSelectAlbum, user } = renderDiscography();

    await user.click(screen.getByText("Discovery"));

    expect(onSelectAlbum).toHaveBeenCalledWith(
      expect.objectContaining({ mode: "album", id: "a1", name: "Discovery", artistName: "Daft Punk" })
    );
  });
});

describe("the artist's other albums, shown on an album page", () => {
  function renderMoreFrom(artistExternalId: string | null, excludeAlbumId = "current") {
    const onSelectAlbum = vi.fn();
    const result = render(
      <MoreFromArtistWidget
        artistExternalId={artistExternalId}
        artistName="Daft Punk"
        excludeAlbumId={excludeAlbumId}
        onSelectAlbum={onSelectAlbum}
      />
    );
    return { ...result, onSelectAlbum, user: userEvent.setup() };
  }

  it("shows nothing at all until the catalog has named the artist", () => {
    const { container } = renderMoreFrom(null);

    expect(container).toBeEmptyDOMElement();
    expect(api.discographyArgs).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }));
  });

  it("leaves out the album the listener is already looking at", () => {
    api.discography = {
      groups: [{ recordType: "album", albums: [album("current", "Discovery"), album("a2", "Homework")] }],
    };

    renderMoreFrom("artist-1");

    expect(screen.queryByText("Discovery")).not.toBeInTheDocument();
    expect(screen.getByText("Homework")).toBeInTheDocument();
  });

  it("takes the whole rail away when the artist has only this one album", () => {
    api.discography = { groups: [{ recordType: "album", albums: [album("current", "Discovery")] }] };

    renderMoreFrom("artist-1");

    expect(
      screen.queryByText(enContentDetail.sections.moreFrom.replace("{{name}}", "Daft Punk"))
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enContentDetail.rail.next })).not.toBeInTheDocument();
  });

  it("shows a placeholder in the rail's place while it is still being fetched", () => {
    api.discographyLoading = true;

    renderMoreFrom("artist-1");

    expect(screen.getByText(enContentDetail.sections.moreFrom.replace("{{name}}", "Daft Punk"))).toBeInTheDocument();
  });

  it("scrolls the rail in both directions", async () => {
    api.discography = {
      groups: [{ recordType: "album", albums: [album("a1", "Homework"), album("a2", "Human After All")] }],
    };
    const { user } = renderMoreFrom("artist-1");

    await user.click(screen.getByRole("button", { name: enContentDetail.rail.next }));
    await user.click(screen.getByRole("button", { name: enContentDetail.rail.prev }));

    expect(Element.prototype.scrollBy).toHaveBeenCalledTimes(2);
  });

  it("opens the album the listener chose off the rail", async () => {
    api.discography = { groups: [{ recordType: "album", albums: [album("a2", "Homework")] }] };
    const { onSelectAlbum, user } = renderMoreFrom("artist-1");

    await user.click(screen.getByText("Homework"));

    expect(onSelectAlbum).toHaveBeenCalledWith(expect.objectContaining({ id: "a2", artistName: "Daft Punk" }));
  });
});

describe("the similar artists", () => {
  function renderSimilar() {
    const onSelectArtist = vi.fn();
    render(<ArtistSimilarWidget artistName="Daft Punk" catalogArtistId="artist-1" onSelectArtist={onSelectArtist} />);
    return { onSelectArtist, user: userEvent.setup() };
  }

  it("asks the catalog by the artist's own id, so a shared name cannot answer for it", () => {
    renderSimilar();

    expect(api.similarArgs).toHaveBeenCalledWith({ artistName: "Daft Punk", catalogArtistId: "artist-1" });
  });

  it("says there are none rather than showing an empty rail", () => {
    api.similar = [];

    renderSimilar();

    expect(screen.getByText(enContentDetail.empty.similar)).toBeInTheDocument();
  });

  it("lists the artists the catalog suggested", () => {
    api.similar = [{ catalogArtistId: "artist-2", name: "Air", image: null }];

    renderSimilar();

    expect(screen.getByText("Air")).toBeInTheDocument();
  });

  it("opens the artist the listener chose", async () => {
    api.similar = [{ catalogArtistId: "artist-2", name: "Air", image: null }];
    const { onSelectArtist, user } = renderSimilar();

    await user.click(screen.getByText("Air"));

    expect(onSelectArtist).toHaveBeenCalledWith(expect.objectContaining({ mode: "artist", id: "artist-2" }));
  });

  it("goes nowhere for a suggestion the catalog could not resolve", async () => {
    api.similar = [{ catalogArtistId: null, name: "Stardust", image: null }];
    const { onSelectArtist, user } = renderSimilar();

    await user.click(screen.getByText("Stardust"));

    expect(onSelectArtist).not.toHaveBeenCalled();
  });

  it("scrolls the rail in both directions", async () => {
    api.similar = [
      { catalogArtistId: "artist-2", name: "Air", image: null },
      { catalogArtistId: "artist-3", name: "Justice", image: null },
    ];
    const { user } = renderSimilar();

    await user.click(screen.getByRole("button", { name: enContentDetail.rail.next }));
    await user.click(screen.getByRole("button", { name: enContentDetail.rail.prev }));

    expect(Element.prototype.scrollBy).toHaveBeenCalledTimes(2);
  });

  it("marks the other artist under review, told apart from this one by its accent, and only it", () => {
    api.similar = [
      { catalogArtistId: "artist-2", name: "Álex Ubago", image: null },
      { catalogArtistId: "artist-3", name: "alex ubago", image: null },
      { catalogArtistId: "artist-4", name: "Air", image: null },
    ];
    render(
      <ArtistSimilarWidget
        artistName="Daft Punk"
        catalogArtistId="artist-1"
        onSelectArtist={vi.fn()}
        markedName="Alex Ubago"
      />
    );

    expect(screen.getAllByText(enContentDetail.review.otherOne)).toHaveLength(1);
    expect(screen.getByRole("button", { name: /alex ubago/ })).toHaveTextContent(enContentDetail.review.otherOne);
  });

  it("marks nothing outside a review", () => {
    api.similar = [{ catalogArtistId: "artist-2", name: "Alex Ubago", image: null }];

    renderSimilar();

    expect(screen.queryByText(enContentDetail.review.otherOne)).not.toBeInTheDocument();
  });
});
