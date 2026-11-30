import { afterEach, describe, expect, it, vi } from "vitest";

import type { BoardSize } from "@hooks/api/queries/board/types";
import type { RadioStation } from "@hooks/api/queries/internet-radio/types";
import type { LiveStationStatus } from "@hooks/ui/player";
import { fireEvent, renderWithProviders, screen, within } from "@test/test-utils";

import { LiveRadio } from "../LiveRadio";

const mocks = vi.hoisted(() => ({
  stations: vi.fn(),
  toggleStation: vi.fn(),
  statuses: new Map<string, LiveStationStatus>(),
}));

vi.mock("@hooks/api/queries/internet-radio/useInternetRadioStations", () => ({
  useInternetRadioStations: () => mocks.stations(),
}));
vi.mock("@hooks/ui/useStationPlayback", () => ({
  useStationPlayback: () => ({
    toggleStation: mocks.toggleStation,
    statusOf: (id: string) => mocks.statuses.get(id) ?? null,
  }),
}));

function station(id: string, name: string, tags: string[]): RadioStation {
  return {
    id,
    name,
    streamUrl: `https://streams.example.com/${id}`,
    homepageUrl: null,
    codec: "mp3",
    bitrateKbps: 128,
    tags,
    country: "ES",
    fromDirectory: false,
    addedAt: new Date(0).toISOString(),
  };
}

const STATIONS = [
  station("a", "Alpha FM", ["jazz", "soul", "funk"]),
  station("b", "Beta Radio", ["rock"]),
  station("c", "Gamma One", []),
];

function ready<T>(data: T) {
  return { data, isLoading: false, isError: false };
}

afterEach(() => {
  vi.clearAllMocks();
  mocks.statuses.clear();
});

describe("LiveRadio", () => {
  it("lists the stations in order, each with its name and its first two tags", () => {
    mocks.stations.mockReturnValue(ready(STATIONS));
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    const tiles = screen.getAllByRole("article");
    expect(tiles.map((tile) => within(tile).getByRole("button").getAttribute("aria-label"))).toEqual([
      "Play Alpha FM",
      "Play Beta Radio",
      "Play Gamma One",
    ]);
    expect(within(tiles[0]).getByText("Alpha FM")).toBeInTheDocument();
    expect(within(tiles[0]).getByText("jazz · soul")).toBeInTheDocument();
    expect(within(tiles[1]).getByText("rock")).toBeInTheDocument();
    expect(tiles[2]).not.toHaveTextContent("·");
  });

  it.each<BoardSize>(["S", "M", "L", "XL"])("draws the same rail of tiles at size %s", (size) => {
    mocks.stations.mockReturnValue(ready(STATIONS));
    renderWithProviders(<LiveRadio size={size} info="x" />);

    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("plays the pressed station with the whole list as the ring", () => {
    mocks.stations.mockReturnValue(ready(STATIONS));
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    fireEvent.click(screen.getByRole("button", { name: "Play Beta Radio" }));

    expect(mocks.toggleStation).toHaveBeenCalledTimes(1);
    expect(mocks.toggleStation).toHaveBeenCalledWith(STATIONS, "b");
  });

  it.each<[LiveStationStatus]>([["playing"], ["connecting"]])(
    "marks a %s station with one LIVE badge and offers to stop it",
    (status) => {
      mocks.stations.mockReturnValue(ready(STATIONS));
      mocks.statuses.set("a", status);
      renderWithProviders(<LiveRadio size="XL" info="x" />);

      const [live] = screen.getAllByRole("article");
      expect(within(live).getAllByText("LIVE")).toHaveLength(1);
      expect(within(live).queryByText("No signal")).toBeNull();
      expect(within(live).getByRole("button", { name: "Stop Alpha FM" })).toBeInTheDocument();
      expect(screen.getAllByText("LIVE")).toHaveLength(1);
    }
  );

  it("says No signal on a failed station and shows no LIVE badge on it", () => {
    mocks.stations.mockReturnValue(ready(STATIONS));
    mocks.statuses.set("b", "failed");
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    const failed = screen.getAllByRole("article")[1];
    expect(within(failed).getByText("No signal").parentElement).toHaveAttribute("title", "Not responding");
    expect(within(failed).queryByText("LIVE")).toBeNull();
    expect(within(failed).getByRole("button", { name: "Play Beta Radio" })).toBeInTheDocument();
  });

  it.each<[string, LiveStationStatus | null]>([
    ["stopped", "stopped"],
    ["not the live one", null],
  ])("leaves a %s station without any mark", (_name, status) => {
    mocks.stations.mockReturnValue(ready(STATIONS));
    if (status) mocks.statuses.set("a", status);
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    expect(screen.queryByText("LIVE")).toBeNull();
    expect(screen.queryByText("No signal")).toBeNull();
  });

  it("links See all to the Library stations tab", () => {
    mocks.stations.mockReturnValue(ready(STATIONS));
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    expect(screen.getByRole("link", { name: "See all Live radio stations" })).toHaveAttribute(
      "href",
      "/library?tab=stations"
    );
    expect(screen.getByRole("heading", { name: "Live radio" })).toBeInTheDocument();
  });

  it("says there are no stations and links to add them in the Library", () => {
    mocks.stations.mockReturnValue(ready([]));
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    expect(screen.getByText("No stations yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Add stations in Library" })).toHaveAttribute(
      "href",
      "/library?tab=stations"
    );
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("says when the stations could not be loaded, and keeps the empty invitation out of it", () => {
    mocks.stations.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    expect(screen.getByText("Couldn't load this right now.")).toBeInTheDocument();
    expect(screen.queryByText("No stations yet.")).toBeNull();
  });

  it("shows neither tiles nor a note while loading", () => {
    mocks.stations.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    renderWithProviders(<LiveRadio size="XL" info="x" />);

    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.queryByText("No stations yet.")).toBeNull();
  });

  it("never requests a remote image for a station", () => {
    mocks.stations.mockReturnValue(ready(STATIONS));
    mocks.statuses.set("a", "playing");
    const { container } = renderWithProviders(<LiveRadio size="XL" info="x" />);

    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(container.querySelectorAll("[src]")).toHaveLength(0);
    expect(container.innerHTML).not.toContain("url(");
  });
});
