import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import type { LiveStationStatus } from "@hooks/ui/player";
import enLibrary from "@modules/i18n/messages/en/library.json";
import { createLibraryController, createLibraryShell, createRadioStation } from "@test/factories";
import { renderWithProviders, screen, within } from "@test/test-utils";

import { VIEW_CONFIG } from "../../../constants";

const list = vi.hoisted(() => ({
  current: { data: undefined, isLoading: false, isError: false } as {
    data: RadioStation[] | undefined;
    isLoading: boolean;
    isError: boolean;
  },
}));
const statusById = vi.hoisted(() => ({ current: {} as Record<string, LiveStationStatus> }));
const toggleStation = vi.hoisted(() => vi.fn());
const refreshMutate = vi.hoisted(() => vi.fn());
const removeMutate = vi.hoisted(() => vi.fn());
const forgetStation = vi.hoisted(() => vi.fn());

vi.mock("@hooks/api/queries/internet-radio/useInternetRadioStations", () => ({
  useInternetRadioStations: () => list.current,
}));
vi.mock("@hooks/ui/useStationPlayback", () => ({
  useStationPlayback: () => ({ toggleStation, statusOf: (id: string) => statusById.current[id] ?? null }),
}));
vi.mock("@hooks/ui/player", () => ({ playerActions: { forgetStation } }));
vi.mock("@hooks/api/mutations/internet-radio/useRefreshStation", () => ({
  useRefreshStation: () => ({ mutate: refreshMutate }),
}));
const reportRemoved = vi.hoisted(() => ({ current: (_stationId: string): void => undefined }));
vi.mock("@hooks/api/mutations/internet-radio/useRemoveStation", () => ({
  useRemoveStation: (onRemoved: (stationId: string) => void) => {
    reportRemoved.current = onRemoved;
    return { mutate: removeMutate };
  },
}));
vi.mock("../../../hooks/useLibraryTrackActions", () => ({ useLibraryTrackActions: () => ({}) }));
vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: false, currentUser: null, isLoading: false }),
}));
vi.mock("../../ImportLibraryMenu", () => ({ ImportLibraryMenu: () => null }));
vi.mock("../../LibraryShelf", () => ({ LibraryShelfHeader: () => null }));
vi.mock("../../LibraryFilterSidebar/LibraryFilterSidebar", () => ({ LibraryFilterSidebar: () => null }));
vi.mock("../../LibraryFilterSheet/LibraryFilterSheet", () => ({ LibraryFilterSheet: () => null }));
vi.mock("@hooks/api/mutations/internet-radio/useUpdateStation", () => ({
  useUpdateStation: () => ({ mutate: vi.fn(), isPending: false }),
}));

import { StationsViewMode } from "../StationsViewMode";

const copy = enLibrary.stations;
const page = enLibrary.page;

const jazz = createRadioStation({
  id: "jazz",
  name: "Smooth Jazz",
  tags: ["jazz"],
  country: "US",
  codec: "mp3",
  bitrateKbps: 128,
  homepageUrl: "https://jazz.example.com",
  fromDirectory: true,
});
const rock = createRadioStation({ id: "rock", name: "Rock FM", tags: ["rock"], country: "DE" });

function renderView(
  overrides: Parameters<typeof createLibraryController>[0] = {},
  phone = false,
  onAddStation?: () => void
) {
  const controller = createLibraryController({
    view: "stations",
    config: VIEW_CONFIG.stations,
    sort: "name",
    effectiveDirection: "asc",
    ...overrides,
  });
  const shell = createLibraryShell({ phone, onAddStation });
  return { controller, shell, ...renderWithProviders(<StationsViewMode controller={controller} shell={shell} />) };
}

beforeEach(() => {
  vi.clearAllMocks();
  list.current = { data: [rock, jazz], isLoading: false, isError: false };
  statusById.current = {};
});

describe("StationsViewMode on desktop", () => {
  it("shows a table with the Station, Tags, Country and Format columns", () => {
    renderView();

    for (const name of [page.columns.station, page.columns.tags, page.columns.country, page.columns.format]) {
      expect(screen.getByRole("columnheader", { name })).toBeInTheDocument();
    }
    const rows = screen.getAllByRole("row");
    expect(rows.some((row) => within(row).queryByText("Smooth Jazz") !== null)).toBe(true);
    expect(screen.getByText("MP3 128 kbps")).toBeInTheDocument();
  });

  it("lists the stations A to Z", () => {
    renderView();

    const names = screen.getAllByText(/Smooth Jazz|Rock FM/).map((node) => node.textContent);
    expect(names).toEqual(["Rock FM", "Smooth Jazz"]);
  });

  it("narrows by the search, matching the name and the tags", () => {
    renderView({ search: "jazz" });

    expect(screen.getByText("Smooth Jazz")).toBeInTheDocument();
    expect(screen.queryByText("Rock FM")).not.toBeInTheDocument();
  });

  it("narrows by the country filter", () => {
    renderView({ filters: { country: ["DE"] } });

    expect(screen.getByText("Rock FM")).toBeInTheDocument();
    expect(screen.queryByText("Smooth Jazz")).not.toBeInTheDocument();
  });

  it("plays a station from a click on its row, over the visible list", async () => {
    const { user } = renderView();

    await user.click(screen.getByText("Smooth Jazz"));

    expect(toggleStation).toHaveBeenCalledWith([rock, jazz], "jazz");
  });

  it("plays from the row's play button without playing twice", async () => {
    const { user } = renderView();

    await user.click(screen.getByRole("button", { name: "Play Smooth Jazz" }));

    expect(toggleStation).toHaveBeenCalledTimes(1);
  });

  it("marks the station on air once with LIVE and offers Stop", () => {
    statusById.current = { jazz: "playing" };
    renderView();

    expect(screen.getAllByText(/live/i).filter((node) => node.closest("[data-live]") !== null).length).toBeGreaterThan(
      0
    );
    expect(screen.getByRole("button", { name: "Stop Smooth Jazz" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play Rock FM" })).toBeInTheDocument();
  });

  it("flags a station that stopped answering", () => {
    statusById.current = { rock: "failed" };
    renderView();

    expect(screen.getAllByText("Not responding").length).toBeGreaterThan(0);
  });
});

describe("StationsViewMode states", () => {
  it("shows the first-use empty state with an Add station button", async () => {
    list.current = { data: [], isLoading: false, isError: false };
    const onAddStation = vi.fn();
    const { user } = renderView({}, false, onAddStation);

    expect(screen.getByText(page.empty.stationsNothingYetTitle)).toBeInTheDocument();
    expect(screen.getByText(page.empty.stationsNothingYet)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.add.button }));
    expect(onAddStation).toHaveBeenCalledTimes(1);
  });

  it("shows the narrowed empty state when the search matches nothing", () => {
    renderView({ search: "zzzz" });

    expect(screen.getByText(page.empty.stationsTitle)).toBeInTheDocument();
  });

  it("shows the error state when the list fails", () => {
    list.current = { data: undefined, isLoading: false, isError: true };
    renderView();

    expect(screen.queryByText("Smooth Jazz")).not.toBeInTheDocument();
    expect(screen.getByText(page.error.title)).toBeInTheDocument();
  });

  it("shows no stations while loading", () => {
    list.current = { data: undefined, isLoading: true, isError: false };
    renderView();

    expect(screen.queryByText("Smooth Jazz")).not.toBeInTheDocument();
    expect(screen.queryByText(page.empty.stationsNothingYetTitle)).not.toBeInTheDocument();
  });
});

describe("StationsViewMode on a phone", () => {
  it("lists stations as rows with no table", () => {
    renderView({}, true);

    expect(screen.queryByRole("columnheader", { name: page.columns.station })).not.toBeInTheDocument();
    expect(screen.getByText("Smooth Jazz")).toBeInTheDocument();
    expect(screen.getByText("Rock FM")).toBeInTheDocument();
  });

  it("plays a row on tap", async () => {
    const { user } = renderView({}, true);

    await user.click(screen.getByRole("button", { name: "Play Rock FM" }));

    expect(toggleStation).toHaveBeenCalledWith([rock, jazz], "rock");
  });
});

describe("StationsViewMode row menu", () => {
  async function openMenuFor(stationName: string) {
    const rendered = renderView();
    await rendered.user.click(screen.getByRole("button", { name: `Actions for ${stationName}` }));
    return rendered;
  }

  it("offers website and refresh for a directory station with a homepage", async () => {
    await openMenuFor("Smooth Jazz");

    expect(await screen.findByRole("menuitem", { name: copy.menu.website })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: copy.menu.refresh })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: copy.menu.edit })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: copy.menu.remove })).toBeInTheDocument();
  });

  it("offers neither website nor refresh for a pasted station without a homepage", async () => {
    await openMenuFor("Rock FM");

    expect(await screen.findByRole("menuitem", { name: copy.menu.edit })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: copy.menu.website })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: copy.menu.refresh })).not.toBeInTheDocument();
  });

  it("refreshes the address of a directory station", async () => {
    const { user } = await openMenuFor("Smooth Jazz");

    await user.click(await screen.findByRole("menuitem", { name: copy.menu.refresh }));

    expect(refreshMutate).toHaveBeenCalledWith({ id: "jazz" });
  });

  it("asks before removing, naming the station, and leaves the player alone until the server has removed it", async () => {
    statusById.current = { jazz: "playing" };
    const { user } = await openMenuFor("Smooth Jazz");

    await user.click(await screen.findByRole("menuitem", { name: copy.menu.remove }));
    expect(removeMutate).not.toHaveBeenCalled();
    expect(await screen.findByText(copy.remove.message.replace("{{name}}", "Smooth Jazz"))).toBeInTheDocument();
    expect(screen.getByText(copy.remove.title)).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: copy.remove.confirm }));

    expect(removeMutate).toHaveBeenCalledWith({ id: "jazz" });
    expect(forgetStation).not.toHaveBeenCalled();
  });

  it("tells the player to forget a station once it is removed, on air or not, since a session may still hold it", async () => {
    renderView();

    reportRemoved.current("rock");

    expect(forgetStation).toHaveBeenCalledWith("rock");
  });

  it("keeps the station when the removal is cancelled", async () => {
    const { user } = await openMenuFor("Rock FM");

    await user.click(await screen.findByRole("menuitem", { name: copy.menu.remove }));
    await user.click(await screen.findByRole("button", { name: /cancel/i }));

    expect(removeMutate).not.toHaveBeenCalled();
    expect(forgetStation).not.toHaveBeenCalled();
  });

  it("opens the edit dialog with the name and the address", async () => {
    const { user } = await openMenuFor("Smooth Jazz");

    await user.click(await screen.findByRole("menuitem", { name: copy.menu.edit }));

    expect(await screen.findByRole("heading", { name: copy.edit.title })).toBeInTheDocument();
    expect(screen.getByLabelText(copy.edit.name)).toHaveValue("Smooth Jazz");
    expect(screen.getByLabelText(copy.edit.address)).toHaveValue(jazz.streamUrl);
  });
});
