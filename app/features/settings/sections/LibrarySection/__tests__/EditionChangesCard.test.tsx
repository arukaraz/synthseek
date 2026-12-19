import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { EditionChange, EditionChangeFilter } from "@hooks/api/queries/library/types";
import { renderWithProviders, screen, within } from "@test/test-utils";

const changes = vi.hoisted(() => ({
  list: [] as EditionChange[],
  isLoading: false,
  isError: false,
  hasNextPage: false,
  isFetchingNextPage: false,
  isFetchNextPageError: false,
  fetchNextPage: vi.fn(),
  filters: [] as string[],
}));

vi.mock("@hooks/api/queries/useAlbumEditions", () => ({
  useEditionChanges: (filter: EditionChangeFilter) => {
    changes.filters.push(filter);
    return {
      changes: changes.list,
      isLoading: changes.isLoading,
      isError: changes.isError,
      hasNextPage: changes.hasNextPage,
      isFetchingNextPage: changes.isFetchingNextPage,
      isFetchNextPageError: changes.isFetchNextPageError,
      fetchNextPage: changes.fetchNextPage,
    };
  },
}));

vi.mock("@features/library/components/ChangeEditionDialog", () => ({
  ChangeEditionDialog: ({ albumId, onClose }: { albumId: string; onClose: () => void }) => (
    <button type="button" onClick={onClose}>
      dialog-for-{albumId}
    </button>
  ),
}));

import { EditionChangesCard } from "../EditionChangesCard";

const NOW = new Date(2026, 11, 18, 18, 0);

function change(overrides: Partial<EditionChange>): EditionChange {
  return {
    id: "c1",
    reason: "arrival",
    at: new Date(2026, 11, 18, 16, 0),
    artist: "Rihanna",
    cover: null,
    from: { albumId: "alb-13", externalId: "e13", name: "A Girl Like Me", tracks: 13 },
    to: { albumId: "alb-14", externalId: "e14", name: "A Girl Like Me", tracks: 14 },
    moves: [
      { trackId: "t1", title: "SOS", fromExternalId: "e13", toExternalId: "e14" },
      { trackId: "t2", title: "Pon de Replay (Full Phatt Remix)", fromExternalId: "e13", toExternalId: null },
    ],
    ...overrides,
  };
}

describe("EditionChangesCard", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    changes.list = [change({})];
    changes.isLoading = false;
    changes.isError = false;
    changes.hasNextPage = false;
    changes.isFetchingNextPage = false;
    changes.isFetchNextPageError = false;
    changes.fetchNextPage = vi.fn();
    changes.filters = [];
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("describes what the log is and that no file moves", () => {
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("Edition changes")).toBeInTheDocument();
    expect(screen.getByText("Albums whose songs moved to another edition.")).toBeInTheDocument();
    expect(
      screen.getByText("Your files stay where they are. Only the album they show under changes.")
    ).toBeInTheDocument();
  });

  it("shows the album and artist, the songs that moved, why, when and the song counts", () => {
    renderWithProviders(<EditionChangesCard />);

    const [row] = screen.getAllByRole("listitem");
    expect(within(row).getByText("· Rihanna")).toBeInTheDocument();
    expect(row).toHaveTextContent("2 songs moved here from the 13 songs edition");
    expect(within(row).getByText("2h ago")).toBeInTheDocument();
    expect(within(row).getByText("13 songs → 14 songs")).toBeInTheDocument();
    expect(within(row).getAllByText("A new file arrived").length).toBeGreaterThan(0);
  });

  it("names the edition the songs came from when it has another name", () => {
    changes.list = [change({ from: { albumId: "alb-1", externalId: "e1", name: "Rated R", tracks: 13 }, moves: [] })];
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("Rated R")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("0 songs moved here from Rated R");
  });

  it("names no song count it does not know", () => {
    changes.list = [
      change({ from: { albumId: "alb-0", externalId: "library:abc", name: "A Girl Like Me", tracks: 0 } }),
    ];
    renderWithProviders(<EditionChangesCard />);

    const [row] = screen.getAllByRole("listitem");
    expect(row).toHaveTextContent("2 songs moved here from another edition of this album");
    expect(row).not.toHaveTextContent("0 songs");
    expect(within(row).getByText("14 songs")).toBeInTheDocument();
  });

  it("leaves the song counts out when neither is known", () => {
    changes.list = [
      change({
        from: { albumId: "alb-0", externalId: "library:abc", name: "A Girl Like Me", tracks: 0 },
        to: { albumId: "alb-1", externalId: "library:def", name: "A Girl Like Me", tracks: 0 },
      }),
    ];
    renderWithProviders(<EditionChangesCard />);

    const [row] = screen.getAllByRole("listitem");
    expect(row).not.toHaveTextContent("0 songs");
    expect(row).not.toHaveTextContent("→");
  });

  it.each([
    ["arrival", "A new file arrived"],
    ["library_check", "Library check"],
    ["chosen", "Chosen by you"],
  ] as const)("names the %s reason", (reason, label) => {
    changes.list = [change({ reason })];
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getAllByText(label).length).toBeGreaterThan(0);
  });

  it("groups the changes by day", () => {
    changes.list = [
      change({ id: "today", to: { albumId: "a1", externalId: "x1", name: "Today Album", tracks: 1 } }),
      change({
        id: "yesterday",
        at: new Date(2026, 11, 17, 23, 0),
        to: { albumId: "a2", externalId: "x2", name: "Yesterday Album", tracks: 1 },
      }),
      change({
        id: "week",
        at: new Date(2026, 11, 14, 9, 0),
        to: { albumId: "a3", externalId: "x3", name: "Week Album", tracks: 1 },
      }),
      change({
        id: "earlier",
        at: new Date(2026, 11, 1, 9, 0),
        to: { albumId: "a4", externalId: "x4", name: "Earlier Album", tracks: 1 },
      }),
    ];
    renderWithProviders(<EditionChangesCard />);

    for (const [group, album] of [
      ["Today", "Today Album"],
      ["Yesterday", "Yesterday Album"],
      ["This week", "Week Album"],
      ["Earlier", "Earlier Album"],
    ]) {
      const section = screen.getByRole("region", { name: group });
      expect(within(section).getByText(album)).toBeInTheDocument();
      expect(within(section).getAllByRole("listitem")).toHaveLength(1);
    }
  });

  it("opens the moved songs numbered, and marks a song with no place on the new edition as an extra", async () => {
    const { user } = renderWithProviders(<EditionChangesCard />);

    expect(screen.queryByText("SOS")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "See the songs" }));

    const songs = within(screen.getByRole("list", { name: "Songs moved to A Girl Like Me" })).getAllByRole("listitem");
    expect(songs[0]).toHaveTextContent("1SOS");
    expect(songs[1]).toHaveTextContent("2Pon de Replay (Full Phatt Remix)Extra");
    expect(
      screen.getByText("An extra is a song this edition does not list. It stays with the album, at the end.")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Hide the songs" }));

    expect(screen.queryByText("SOS")).not.toBeInTheDocument();
  });

  it("explains extras only when a moved song is one", async () => {
    changes.list = [change({ moves: [{ trackId: "t1", title: "SOS", fromExternalId: "e13", toExternalId: "e14" }] })];
    const { user } = renderWithProviders(<EditionChangesCard />);

    await user.click(screen.getByRole("button", { name: "See the songs" }));

    expect(screen.getByText("SOS")).toBeInTheDocument();
    expect(screen.queryByText(/An extra is a song/)).not.toBeInTheDocument();
  });

  it("opens the change dialog for the album it is on now", async () => {
    const { user } = renderWithProviders(<EditionChangesCard />);

    const change = screen.getByRole("button", { name: "Change edition of A Girl Like Me" });
    expect(change).toHaveTextContent("Change edition…");
    await user.click(change);

    expect(screen.getByRole("button", { name: "dialog-for-alb-14" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "dialog-for-alb-14" }));

    expect(screen.queryByRole("button", { name: "dialog-for-alb-14" })).not.toBeInTheDocument();
  });

  it("hides Change edition when the album it is on now is gone", () => {
    changes.list = [change({ to: { albumId: null, externalId: "e14", name: "A Girl Like Me", tracks: 14 } })];
    renderWithProviders(<EditionChangesCard />);

    expect(screen.queryByRole("button", { name: /Change edition of/ })).not.toBeInTheDocument();
  });

  it("says no album has changed edition yet, without the filter, when the log is empty", () => {
    changes.list = [];
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("No album has changed edition yet")).toBeInTheDocument();
    expect(screen.getByText(/When the songs of a folder move to another edition/)).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Which changes" })).not.toBeInTheDocument();
  });

  it("asks the server for the kind of change picked, and keeps the filter when none is of that kind", async () => {
    const { user } = renderWithProviders(<EditionChangesCard />);
    expect(changes.filters.at(-1)).toBe("all");

    changes.list = [];
    await user.click(screen.getByRole("radio", { name: "Automatic" }));

    expect(changes.filters.at(-1)).toBe("automatic");
    expect(screen.getByText("No change of this kind yet.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Automatic" })).toHaveAttribute("aria-checked", "true");

    await user.click(screen.getByRole("radio", { name: "By you" }));

    expect(changes.filters.at(-1)).toBe("chosen");
  });

  it("keeps the filter on a return to all while the log loads again", async () => {
    const { user } = renderWithProviders(<EditionChangesCard />);

    changes.list = [];
    await user.click(screen.getByRole("radio", { name: "By you" }));
    changes.isLoading = true;
    await user.click(screen.getByRole("radio", { name: "All" }));

    expect(changes.filters.at(-1)).toBe("all");
    expect(screen.getByRole("radio", { name: "All" })).toHaveAttribute("aria-checked", "true");
  });

  it("loads the next page when there is one", async () => {
    changes.hasNextPage = true;
    const { user } = renderWithProviders(<EditionChangesCard />);

    await user.click(screen.getByRole("button", { name: "Show more" }));

    expect(changes.fetchNextPage).toHaveBeenCalledTimes(1);
  });

  it("offers no next page at the end of the log, and waits while one loads", () => {
    const view = renderWithProviders(<EditionChangesCard />);
    expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();

    changes.hasNextPage = true;
    changes.isFetchingNextPage = true;
    view.rerender(<EditionChangesCard />);

    expect(screen.getByRole("button", { name: "Loading…" })).toBeDisabled();
  });

  it("keeps the loaded changes and offers to try again when the next page fails", () => {
    changes.isError = true;
    changes.isFetchNextPageError = true;
    changes.hasNextPage = true;
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("A Girl Like Me")).toBeInTheDocument();
    expect(screen.getByText("The next changes could not be loaded. Show more tries again.")).toBeInTheDocument();
    expect(screen.queryByText("The edition changes could not be loaded.")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show more" })).toBeEnabled();
  });

  it("shows a loading state and an error state", () => {
    changes.list = [];
    changes.isLoading = true;
    const view = renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("Loading the edition changes")).toBeInTheDocument();

    changes.isLoading = false;
    changes.isError = true;
    view.rerender(<EditionChangesCard />);

    expect(screen.getByText("The edition changes could not be loaded.")).toBeInTheDocument();
  });
});
