import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LibraryCountsResult } from "@hooks/api/queries/library/types";
import { renderWithProviders, screen } from "@test/test-utils";
import enLibrary from "@modules/i18n/messages/en/library.json";

const counts = vi.hoisted((): { data: LibraryCountsResult | undefined } => ({ data: undefined }));

const stations = vi.hoisted((): { data: { id: string }[] | undefined } => ({ data: undefined }));

vi.mock("@hooks/api", () => ({
  useLibraryCounts: () => ({ data: counts.data }),
}));

vi.mock("@hooks/api/queries/internet-radio/useInternetRadioStations", () => ({
  useInternetRadioStations: () => ({ data: stations.data }),
}));

import { ShelfViewPills } from "../ShelfViewPills";

const tabs = enLibrary.page.tabs;

describe("ShelfViewPills", () => {
  beforeEach(() => {
    counts.data = undefined;
    stations.data = undefined;
  });

  it("offers one tab per view and selects the current one", () => {
    renderWithProviders(<ShelfViewPills view="albums" onViewChange={vi.fn()} />);

    expect(screen.getByRole("tablist", { name: tabs.label })).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(screen.getAllByRole("tab").at(-1)).toHaveTextContent(tabs.stations);
    expect(screen.getByRole("tab", { name: tabs.albums })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: tabs.tracks })).toHaveAttribute("aria-selected", "false");
  });

  it("shows each view's count once the counts load", () => {
    counts.data = { tracks: 1200, albums: 3, artists: 2, playlists: 0 };
    stations.data = [{ id: "a" }, { id: "b" }, { id: "c" }];
    renderWithProviders(<ShelfViewPills view="tracks" onViewChange={vi.fn()} />);

    const [artists, albums, tracks, playlists, liveRadio] = screen.getAllByRole("tab");
    expect(artists).toHaveTextContent(`${tabs.artists}2`);
    expect(albums).toHaveTextContent(`${tabs.albums}3`);
    expect(tracks).toHaveTextContent(`${tabs.tracks}1,200`);
    expect(playlists).toHaveTextContent(`${tabs.playlists}0`);
    expect(liveRadio).toHaveTextContent(`${tabs.stations}3`);
  });

  it("switches to the live radio view from its pill", async () => {
    const onViewChange = vi.fn();
    const { user } = renderWithProviders(<ShelfViewPills view="tracks" onViewChange={onViewChange} />);

    await user.click(screen.getByRole("tab", { name: tabs.stations }));

    expect(onViewChange).toHaveBeenCalledWith("stations");
  });

  it("shows no count before the counts load", () => {
    renderWithProviders(<ShelfViewPills view="tracks" onViewChange={vi.fn()} />);

    expect(screen.getByRole("tab", { name: tabs.tracks })).toHaveTextContent(new RegExp(`^${tabs.tracks}$`));
  });

  it("switches to the view whose tab is clicked", async () => {
    const onViewChange = vi.fn();
    const { user } = renderWithProviders(<ShelfViewPills view="tracks" onViewChange={onViewChange} />);

    await user.click(screen.getByRole("tab", { name: tabs.artists }));

    expect(onViewChange).toHaveBeenCalledWith("artists");
  });
});
