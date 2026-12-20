import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enSettings from "@modules/i18n/messages/en/settings.json";

import type { ArtistPair } from "../types";

interface ApiState {
  pairs: ArtistPair[] | undefined;
  failed: boolean;
  merge: ReturnType<typeof vi.fn>;
  keepApart: ReturnType<typeof vi.fn>;
  mergePending: boolean;
  keepApartPending: boolean;
}

const api = vi.hoisted(() => {
  const state: ApiState = {
    pairs: undefined,
    failed: false,
    merge: vi.fn(),
    keepApart: vi.fn(),
    mergePending: false,
    keepApartPending: false,
  };
  return state;
});

vi.mock("@hooks/api/queries/useArtistPairs", () => ({
  useArtistPairs: () => ({
    data: api.pairs === undefined ? undefined : { pairs: api.pairs },
    isLoading: api.pairs === undefined && !api.failed,
    isError: api.failed,
  }),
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
    },
    second: { id: "artist-b", name: "Alex Ubago", mbid: null, catalogArtistIds: [], trackCount: 1, albumCount: 1 },
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.pairs = [pair()];
  api.failed = false;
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

  it("counts the pairs in its title", () => {
    api.pairs = [pair(), pair({ id: "pair-2" })];

    render(<ArtistPairsCard />);

    expect(screen.getByRole("heading", { name: "2 pairs of artists may be the same" })).toBeInTheDocument();
  });

  it("says why the pair is asked about and what each artist holds", () => {
    render(<ArtistPairsCard />);

    expect(screen.getByText(copy.reasons.weak_evidence)).toBeInTheDocument();
    expect(screen.getByText("12 songs, 2 albums")).toBeInTheDocument();
    expect(screen.getByText("1 song, 1 album")).toBeInTheDocument();
    expect(screen.getByText("MusicBrainz mbid-1")).toBeInTheDocument();
    expect(screen.getByText("Catalog 123")).toBeInTheDocument();
    expect(screen.getAllByText(/^MusicBrainz\b/)).toHaveLength(1);
    expect(screen.getAllByText(/^Catalog\b/)).toHaveLength(1);
  });

  it.each([
    ["Álex Ubago", "artist-a"],
    ["Alex Ubago", "artist-b"],
  ])("joins the pair into %s when that one is picked", async (name, survivorId) => {
    const user = userEvent.setup();
    render(<ArtistPairsCard />);

    await user.click(screen.getByRole("button", { name: `Join into ${name}` }));

    expect(api.merge).toHaveBeenCalledWith({ pairId: "pair-1", survivorId });
    expect(api.keepApart).not.toHaveBeenCalled();
  });

  it("tells two artists of the same name apart by the id each join keeps", async () => {
    const user = userEvent.setup();
    api.pairs = [
      pair({
        reason: "same_name",
        first: { id: "artist-a", name: "Pluto", mbid: null, catalogArtistIds: ["7001"], trackCount: 3, albumCount: 1 },
        second: { id: "artist-b", name: "Pluto", mbid: "mbid-9", catalogArtistIds: [], trackCount: 1, albumCount: 1 },
      }),
    ];
    render(<ArtistPairsCard />);

    expect(screen.getByText(copy.reasons.same_name)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Join into Pluto (mbid-9)" }));

    expect(api.merge).toHaveBeenCalledWith({ pairId: "pair-1", survivorId: "artist-b" });
    expect(screen.getByRole("button", { name: "Join into Pluto (7001)" })).toBeInTheDocument();
  });

  it("falls back to the artist id when the same-named artist has no outside id", () => {
    api.pairs = [
      pair({
        first: { id: "artist-a", name: "Pluto", mbid: null, catalogArtistIds: [], trackCount: 3, albumCount: 1 },
        second: { id: "artist-b", name: "Pluto", mbid: null, catalogArtistIds: ["7002"], trackCount: 1, albumCount: 1 },
      }),
    ];

    render(<ArtistPairsCard />);

    expect(screen.getByRole("button", { name: "Join into Pluto (artist-a)" })).toBeInTheDocument();
  });

  it.each(["mbid_conflict", "catalog_overlap", "same_name", "catalog_conflict", "weak_evidence"] as const)(
    "says why a %s pair is asked about",
    (reason) => {
      api.pairs = [pair({ reason })];

      render(<ArtistPairsCard />);

      expect(screen.getByText(copy.reasons[reason])).toBeInTheDocument();
    }
  );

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
  ] as const)("locks every answer while %s is in flight", (_label, pending) => {
    api[pending] = true;

    render(<ArtistPairsCard />);

    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });
});
