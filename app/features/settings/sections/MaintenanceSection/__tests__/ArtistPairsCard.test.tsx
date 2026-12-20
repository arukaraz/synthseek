import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";

import enSettings from "@modules/i18n/messages/en/settings.json";
import { readAnnouncement, resetAnnouncements } from "@utils/announcer";

import type { ArtistPair } from "../types";

interface Identity {
  image: string | null;
  catalogFans: { provider: string; fans: number } | null;
}

interface ApiState {
  pairs: ArtistPair[] | undefined;
  failed: boolean;
  merge: ReturnType<typeof vi.fn>;
  keepApart: ReturnType<typeof vi.fn>;
  openForTarget: ReturnType<typeof vi.fn>;
  openByName: Mock<(name: string) => Promise<void>>;
  identityArgs: Mock<(args: { catalogArtistId: string; artistName: string }) => void>;
  identities: Record<string, Identity>;
  imageLookups: Mock<(name: string, enabled: boolean) => void>;
  imagesByName: Record<string, string>;
  photosLoading: boolean;
  mergePending: boolean;
  keepApartPending: boolean;
}

const api = vi.hoisted(() => {
  const state: ApiState = {
    pairs: undefined,
    failed: false,
    merge: vi.fn(),
    keepApart: vi.fn(),
    openForTarget: vi.fn(),
    openByName: vi.fn(() => Promise.resolve()),
    identityArgs: vi.fn(),
    identities: {},
    imageLookups: vi.fn(),
    imagesByName: {},
    photosLoading: false,
    mergePending: false,
    keepApartPending: false,
  };
  return state;
});

vi.mock("next/image", () => ({
  default: ({ src }: { src: string }) => <span data-testid="cover" data-src={src} />,
}));

vi.mock("@hooks/api/queries/useArtistPairs", () => ({
  useArtistPairs: () => ({
    data: api.pairs === undefined ? undefined : { pairs: api.pairs },
    isLoading: api.pairs === undefined && !api.failed,
    isError: api.failed,
  }),
}));

vi.mock("@hooks/api/queries/content-detail", () => ({
  useArtistIdentity: (args: { catalogArtistId: string; artistName: string }) => {
    api.identityArgs(args);
    return { data: api.identities[args.artistName], isLoading: api.photosLoading };
  },
  useArtistImage: (name: string, enabled: boolean) => {
    api.imageLookups(name, enabled);
    return { image: enabled ? (api.imagesByName[name] ?? null) : null, isLoading: enabled && api.photosLoading };
  },
}));

vi.mock("@hooks/ui/useResolveArtistAndOpen", () => ({
  useResolveArtistAndOpen: () => api.openByName,
}));

vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => ({ openForTarget: api.openForTarget }),
}));

vi.mock("@hooks/api/mutations/library/useArtistPairActions", () => ({
  useMergeArtistPair: () => ({ mutate: api.merge, isPending: api.mergePending }),
  useKeepArtistPairApart: () => ({ mutate: api.keepApart, isPending: api.keepApartPending }),
}));

import { ArtistPairsCard } from "../ArtistPairsCard";

const copy = enSettings.libraryScan.artistPairs;

function pair(overrides: Partial<ArtistPair> = {}): ArtistPair {
  return {
    id: "pair-1",
    reason: "weak_evidence",
    first: {
      id: "artist-a",
      name: "Álex Ubago",
      mbid: "mbid-1",
      catalogArtistIds: ["123"],
      trackCount: 12,
      albumCount: 2,
      covers: ["https://cdn.example/a1.jpg", "https://cdn.example/a2.jpg"],
    },
    second: {
      id: "artist-b",
      name: "Alex Ubago",
      mbid: null,
      catalogArtistIds: [],
      trackCount: 1,
      albumCount: 1,
      covers: [],
    },
    ...overrides,
  };
}

function panelOf(name: string) {
  const panel = screen.getByRole("button", { name: `Open ${name}` }).closest("div[class]")?.parentElement;
  if (!panel) throw new Error(`no panel for ${name}`);
  return panel;
}

beforeEach(() => {
  vi.clearAllMocks();
  api.pairs = [pair()];
  api.failed = false;
  api.identities = {};
  api.imagesByName = {};
  api.photosLoading = false;
  api.mergePending = false;
  api.keepApartPending = false;
});

describe("ArtistPairsCard", () => {
  it("says it is loading while the list loads, and nothing else", () => {
    api.pairs = undefined;

    render(<ArtistPairsCard />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.queryByText(copy.emptyTitle)).not.toBeInTheDocument();
  });

  it("stays on the page and says so when no pair waits for an answer", () => {
    api.pairs = [];

    render(<ArtistPairsCard />);

    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.emptyBody)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("says the list could not be loaded instead of saying there is nothing to review", () => {
    api.pairs = undefined;
    api.failed = true;

    render(<ArtistPairsCard />);

    expect(screen.getByText(copy.loadError)).toBeInTheDocument();
    expect(screen.queryByText(copy.emptyTitle)).not.toBeInTheDocument();
  });

  it("counts the pairs in its title and says which one is shown", () => {
    api.pairs = [pair(), pair({ id: "pair-2" })];

    render(<ArtistPairsCard />);

    expect(screen.getByRole("heading", { name: "2 pairs of artists may be the same" })).toBeInTheDocument();
    expect(screen.getByText("Pair 1 of 2")).toBeInTheDocument();
  });

  it("walks the pairs forward and back, and stops at each end", async () => {
    const user = userEvent.setup();
    api.pairs = [pair(), pair({ id: "pair-2", reason: "same_name" })];
    render(<ArtistPairsCard />);

    expect(screen.getByRole("button", { name: copy.previous })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: copy.next }));

    expect(screen.getByText("Pair 2 of 2")).toBeInTheDocument();
    expect(screen.getByText(copy.reasons.same_name)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: copy.next })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: copy.previous }));

    expect(screen.getByText("Pair 1 of 2")).toBeInTheDocument();
    expect(screen.getByText(copy.reasons.weak_evidence)).toBeInTheDocument();
  });

  it("skips to the next pair and wraps from the last one to the first", async () => {
    const user = userEvent.setup();
    api.pairs = [pair(), pair({ id: "pair-2" }), pair({ id: "pair-3" })];
    render(<ArtistPairsCard />);

    await user.click(screen.getByRole("button", { name: copy.skip }));
    expect(screen.getByText("Pair 2 of 3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.skip }));
    expect(screen.getByText("Pair 3 of 3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.skip }));

    expect(screen.getByText("Pair 1 of 3")).toBeInTheDocument();
    expect(api.merge).not.toHaveBeenCalled();
    expect(api.keepApart).not.toHaveBeenCalled();
  });

  it("tells a screen reader which pair it moved to, through the one shared status region", async () => {
    const user = userEvent.setup();
    resetAnnouncements();
    api.pairs = [pair(), pair({ id: "pair-2" }), pair({ id: "pair-3" })];
    const { container } = render(<ArtistPairsCard />);

    await user.click(screen.getByRole("button", { name: copy.next }));
    expect(readAnnouncement().text).toBe("Pair 2 of 3");
    await user.click(screen.getByRole("button", { name: copy.previous }));
    expect(readAnnouncement().text).toBe("Pair 1 of 3");
    await user.click(screen.getByRole("button", { name: copy.skip }));
    expect(readAnnouncement().text).toBe("Pair 2 of 3");
    expect(container.querySelector("[aria-live]")).toBeNull();
  });

  it("stays on the last pair when the one shown leaves the list", async () => {
    const user = userEvent.setup();
    api.pairs = [pair(), pair({ id: "pair-2" })];
    const { rerender } = render(<ArtistPairsCard />);
    await user.click(screen.getByRole("button", { name: copy.next }));

    api.pairs = [pair()];
    rerender(<ArtistPairsCard />);

    expect(screen.getByText("Pair 1 of 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: copy.next })).toBeDisabled();
  });

  it("says why the pair is asked about, in short and in full, and what each artist holds", () => {
    render(<ArtistPairsCard />);

    expect(screen.getByText(copy.reasonsShort.weak_evidence)).toBeInTheDocument();
    expect(screen.getByText(copy.reasons.weak_evidence)).toBeInTheDocument();
    expect(screen.getByText("12 songs, 2 albums")).toBeInTheDocument();
    expect(screen.getByText("1 song, 1 album")).toBeInTheDocument();
  });

  it.each(["mbid_conflict", "catalog_overlap", "same_name", "catalog_conflict", "weak_evidence"] as const)(
    "says why a %s pair is asked about",
    (reason) => {
      api.pairs = [pair({ reason })];

      render(<ArtistPairsCard />);

      expect(screen.getByText(copy.reasonsShort[reason])).toBeInTheDocument();
      expect(screen.getByText(copy.reasons[reason])).toBeInTheDocument();
    }
  );

  it("shows the fans of an artist with a catalog page and says when one has none", () => {
    api.identities = { "Álex Ubago": { image: null, catalogFans: { provider: "Deezer", fans: 412000 } } };

    render(<ArtistPairsCard />);

    expect(within(panelOf("Álex Ubago")).getByText("412K fans on Deezer")).toBeInTheDocument();
    expect(within(panelOf("Alex Ubago")).getByText(copy.noCatalogPage)).toBeInTheDocument();
    expect(within(panelOf("Álex Ubago")).queryByText(copy.noCatalogPage)).not.toBeInTheDocument();
    expect(api.identityArgs).toHaveBeenCalledWith({ catalogArtistId: "123", artistName: "Álex Ubago" });
    expect(api.identityArgs).toHaveBeenCalledWith({ catalogArtistId: "", artistName: "Alex Ubago" });
  });

  it("does not say an artist with a catalog page has none while its fans are still loading", () => {
    render(<ArtistPairsCard />);

    expect(within(panelOf("Álex Ubago")).queryByText(copy.noCatalogPage)).not.toBeInTheDocument();
    expect(within(panelOf("Álex Ubago")).queryByText(/fans on/)).not.toBeInTheDocument();
    expect(within(panelOf("Alex Ubago")).getByText(copy.noCatalogPage)).toBeInTheDocument();
  });

  it("shows the covers each artist holds, and none for an artist without any", () => {
    render(<ArtistPairsCard />);

    const outsideAvatar = (name: string) =>
      within(panelOf(name))
        .queryAllByTestId("cover")
        .filter((cover) => cover.closest("button") === null);
    const covers = outsideAvatar("Álex Ubago");
    expect(covers).toHaveLength(2);
    expect(covers[0]?.getAttribute("data-src")).toContain("a1.jpg");
    expect(outsideAvatar("Alex Ubago")).toHaveLength(0);
  });

  it("takes each photo the way the library does: by catalog id, else by name, else the first cover", () => {
    const photo = (name: string) =>
      screen
        .getByRole("button", { name: `Open ${name}` })
        .querySelector("[data-testid=cover]")
        ?.getAttribute("data-src") ?? null;

    api.identities = { "Álex Ubago": { image: "https://cdn.example/alex-photo.jpg", catalogFans: null } };
    api.imagesByName = {
      "Alex Ubago": "https://cdn.example/by-name.jpg",
      "Álex Ubago": "https://cdn.example/wrong.jpg",
    };
    const { unmount } = render(<ArtistPairsCard />);
    expect(photo("Álex Ubago")).toContain("alex-photo.jpg");
    expect(photo("Alex Ubago")).toContain("by-name.jpg");
    expect(api.imageLookups).toHaveBeenCalledWith("Álex Ubago", false);
    unmount();

    api.identities = {};
    api.imagesByName = {};
    render(<ArtistPairsCard />);
    expect(photo("Álex Ubago")).toContain("a1.jpg");
    expect(photo("Alex Ubago")).toBeNull();
    expect(within(screen.getByRole("button", { name: "Open Alex Ubago" })).getByText("AU")).toBeInTheDocument();
  });

  it("shows no cover in place of a photo that is still being looked up, as the library does", () => {
    api.photosLoading = true;
    api.pairs = [pair({ second: { ...pair().second, covers: ["https://cdn.example/b1.jpg"] } })];

    render(<ArtistPairsCard />);

    for (const name of ["Álex Ubago", "Alex Ubago"]) {
      expect(
        screen.getByRole("button", { name: `Open ${name}` }).querySelector("[data-testid=cover]"),
        name
      ).toBeNull();
    }
  });

  it.each([
    ["Álex Ubago", "Alex Ubago", "artist-a"],
    ["Alex Ubago", "Álex Ubago", "artist-b"],
  ])("keeps %s and joins the other into it", async (name, other, survivorId) => {
    const user = userEvent.setup();
    render(<ArtistPairsCard />);

    await user.click(screen.getByRole("button", { name: `Keep this one, ${name}, and join ${other} into it` }));

    expect(api.merge).toHaveBeenCalledTimes(1);
    expect(api.merge).toHaveBeenCalledWith({ pairId: "pair-1", survivorId });
    expect(api.keepApart).not.toHaveBeenCalled();
  });

  it("tells two artists of the same name apart by the id each one carries", async () => {
    const user = userEvent.setup();
    api.pairs = [
      pair({
        reason: "same_name",
        first: {
          id: "artist-a",
          name: "Pluto",
          mbid: null,
          catalogArtistIds: ["7001"],
          trackCount: 3,
          albumCount: 1,
          covers: [],
        },
        second: {
          id: "artist-b",
          name: "Pluto",
          mbid: null,
          catalogArtistIds: [],
          trackCount: 1,
          albumCount: 1,
          covers: [],
        },
      }),
    ];
    render(<ArtistPairsCard />);

    await user.click(
      screen.getByRole("button", { name: "Keep this one, Pluto (artist-b), and join Pluto (7001) into it" })
    );

    expect(api.merge).toHaveBeenCalledWith({ pairId: "pair-1", survivorId: "artist-b" });
    expect(screen.getByRole("button", { name: "Open Pluto (7001)" })).toBeInTheDocument();
  });

  it.each([
    [0, "Álex Ubago"],
    [1, "Alex Ubago"],
  ] as const)("opens the usual artist modal on side %i", async (current, name) => {
    const user = userEvent.setup();
    render(<ArtistPairsCard />);

    await user.click(within(panelOf(name)).getByRole("button", { name: copy.openArtist }));

    if (current === 0) {
      expect(api.openForTarget).toHaveBeenCalledTimes(1);
      expect(api.openForTarget).toHaveBeenCalledWith({
        mode: "artist",
        id: "123",
        name,
        artistName: name,
        cover: null,
      });
      expect(api.openByName).not.toHaveBeenCalled();
    } else {
      expect(api.openByName).toHaveBeenCalledTimes(1);
      expect(api.openByName).toHaveBeenCalledWith(name);
      expect(api.openForTarget).not.toHaveBeenCalled();
    }
  });

  it("opens the artist modal from the photo as well", async () => {
    const user = userEvent.setup();
    render(<ArtistPairsCard />);

    await user.click(screen.getByRole("button", { name: "Open Alex Ubago" }));

    expect(api.openByName).toHaveBeenCalledWith("Alex Ubago");
  });

  it("names every button that shows text by that text first, so voice control can reach it", () => {
    render(<ArtistPairsCard />);

    const shownText = (button: HTMLElement) => {
      const copyOf = button.cloneNode(true);
      if (!(copyOf instanceof HTMLElement)) return "";
      copyOf.querySelectorAll("[aria-hidden]").forEach((hidden) => hidden.remove());
      return (copyOf.textContent ?? "").trim();
    };
    const withText = screen.getAllByRole("button").filter((button) => shownText(button) !== "");
    expect(withText.length).toBeGreaterThan(4);
    for (const button of withText) {
      const name = button.getAttribute("aria-label") ?? shownText(button);
      expect(name.startsWith(shownText(button)), `${name} / ${shownText(button)}`).toBe(true);
    }
  });

  it("keeps the pair apart when the administrator says they are different", async () => {
    const user = userEvent.setup();
    render(<ArtistPairsCard />);

    await user.click(screen.getByRole("button", { name: copy.keepApart }));

    expect(api.keepApart).toHaveBeenCalledWith({ pairId: "pair-1" });
    expect(api.merge).not.toHaveBeenCalled();
  });

  it.each([
    ["a join", "mergePending"],
    ["a keep apart", "keepApartPending"],
  ] as const)("locks every answer while %s is in flight, but still lets each artist open", (_label, pending) => {
    api[pending] = true;

    render(<ArtistPairsCard />);

    for (const name of [
      "Keep this one, Álex Ubago, and join Alex Ubago into it",
      "Keep this one, Alex Ubago, and join Álex Ubago into it",
    ])
      expect(screen.getByRole("button", { name })).toBeDisabled();
    expect(screen.getByRole("button", { name: copy.keepApart })).toBeDisabled();
    expect(screen.getByRole("button", { name: copy.skip })).toBeDisabled();
    for (const button of screen.getAllByRole("button", { name: copy.openArtist })) expect(button).toBeEnabled();
  });
});
