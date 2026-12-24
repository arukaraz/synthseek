import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { render, screen, userEvent, within } from "@test/test-utils";

import type { SetNeverList } from "../../WidgetWorkshop/PlaylistSteps/types";
import { EMPTY_NEVER } from "../constants";
import { NeverControls } from "../NeverControls";

const onChange = vi.fn<(never: SetNeverList) => void>();

const { sources } = vi.hoisted(() => ({ sources: { empty: false } }));

vi.mock("@hooks/ui/useDebounce", () => ({ useDebounce: <T,>(value: T) => value }));
vi.mock("@hooks/api/queries/library/useLibraryArtists", () => ({
  useLibraryArtists: () => ({ items: [{ artist: "Bjork" }, { artist: "Can" }] }),
}));
vi.mock("@hooks/api/queries/library/useLibraryTracks", () => ({
  useLibraryTracks: () => ({ items: [{ id: "t1", title: "Hunter", artist: "Bjork" }] }),
}));
vi.mock("@hooks/api/queries/library/useLibraryAlbums", () => ({
  useLibraryAlbums: () => ({ items: [{ id: "a1", name: "Homogenic", artist: "Bjork" }] }),
}));
vi.mock("@hooks/api/queries/widgets/useSetGenres", () => ({ useSetGenres: () => ({ data: ["Ambient", "Rock"] }) }));
vi.mock("@hooks/api/queries/playlists/useNeverLabels", () => ({
  useNeverTrackLabels: () => ({ data: { items: [{ id: "t1", title: "Hunter" }] } }),
  useNeverAlbumLabels: () => ({ data: { a1: { name: "Homogenic" } } }),
}));
vi.mock("@hooks/api/queries/library/useLibraryPlaylists", () => ({
  useLibraryPlaylists: () => ({
    items: sources.empty
      ? []
      : [
          { id: "pl-1", smart: true },
          { id: "pl-mine", smart: true },
          { id: "pl-manual", smart: false },
        ],
  }),
}));
vi.mock("@hooks/api/queries/playlists/useSmartPlaylistNevers", () => ({
  useSmartPlaylistNevers: (ids: string[]) =>
    ids.map((id) => ({
      data: {
        id,
        name: `Rule of ${id}`,
        smart: { kind: "set", set: { never: { ...EMPTY_NEVER, artists: ["Air"] } } },
      },
    })),
}));
vi.mock("@hooks/api/queries/widgets/useMyWidgets", () => ({
  useMyWidgets: () => ({
    data: sources.empty
      ? []
      : [
          { id: "w-1", meta: { name: "Mixes" }, query: { type: "playlists", never: { ...EMPTY_NEVER, maxRating: 2 } } },
          { id: "w-2", meta: { name: "Recipe" }, query: { type: "recipe" } },
        ],
  }),
}));

function Harness({ initial = EMPTY_NEVER, excludeSource = "pl-mine" }) {
  const [never, setNever] = useState<SetNeverList>(initial);
  return (
    <NeverControls
      never={never}
      limits={{ neverMax: 500, neverRatingMax: 4 }}
      excludeSource={excludeSource}
      onChange={(next) => {
        onChange(next);
        setNever(next);
      }}
    />
  );
}

async function pickKind(name: string) {
  await userEvent.click(screen.getByRole("button", { name: "What to never include" }));
  await userEvent.click(await screen.findByRole("menuitemradio", { name }));
}

beforeEach(() => {
  vi.clearAllMocks();
  sources.empty = false;
});

describe("NeverControls", () => {
  it("searches the chosen kind and adds the pick as a removable chip", async () => {
    render(<Harness />);
    await userEvent.type(screen.getByRole("combobox", { name: "Search artists" }), "b");
    await userEvent.click(screen.getByRole("option", { name: /Bjork/ }));

    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_NEVER, artists: ["Bjork"] });

    await userEvent.click(screen.getByRole("button", { name: "Remove Bjork" }));
    expect(onChange).toHaveBeenLastCalledWith(EMPTY_NEVER);
  });

  it.each([
    ["Tracks", "Search tracks", /Hunter/, { tracks: ["t1"] }, "Remove Hunter"],
    ["Albums", "Search albums", /Homogenic/, { albums: ["a1"] }, "Remove Homogenic"],
    ["Genres", "Search genres", /Rock/, { genres: ["rock"] }, "Remove rock"],
  ])("adds from the %s search and names the chip", async (kind, search, option, added, removal) => {
    render(<Harness />);
    await pickKind(kind);
    await userEvent.type(screen.getByRole("combobox", { name: search }), "o");
    await userEvent.click(screen.getByRole("option", { name: option }));

    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_NEVER, ...added });
    expect(screen.getByRole("button", { name: removal })).toBeInTheDocument();
  });

  it("names chips whose track or album is gone", () => {
    render(<Harness initial={{ ...EMPTY_NEVER, tracks: ["gone"], albums: ["gone"] }} />);

    expect(screen.getByText("A track no longer in your library")).toBeInTheDocument();
    expect(screen.getByText("An album no longer in your library")).toBeInTheDocument();
  });

  it("adds a rating only once the stars are picked, and only once", async () => {
    render(<Harness />);
    await pickKind("Rating");

    expect(screen.getByRole("button", { name: "Pick the stars" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "2 stars" }));
    await userEvent.click(screen.getByRole("button", { name: "Add 2 stars or less" }));

    expect(onChange).toHaveBeenCalledWith({ ...EMPTY_NEVER, maxRating: 2 });
    expect(screen.getByRole("button", { name: "Add 2 stars or less" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove 2 stars or less" })).toBeInTheDocument();
  });

  it("copies the list of another playlist or widget, leaving this one out", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Copy from" }));
    const menu = await screen.findByRole("menu");

    expect(within(menu).queryByText("Rule of pl-mine")).not.toBeInTheDocument();
    expect(within(menu).queryByText("Recipe")).not.toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: /Mixes/ })).toHaveTextContent("1");
    await userEvent.click(within(menu).getByRole("menuitem", { name: /Rule of pl-1/ }));

    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_NEVER, artists: ["Air"] });
  });

  it("says when there is nothing to copy", async () => {
    sources.empty = true;
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Copy from" }));

    expect(await screen.findByText("Nothing to copy yet.")).toBeInTheDocument();
  });
});
