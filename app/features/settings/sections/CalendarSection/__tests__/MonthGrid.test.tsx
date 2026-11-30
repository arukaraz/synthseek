import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { FollowRelease } from "@hooks/api/queries/artist-follow/types";
import type { Show } from "@hooks/api/queries/concerts/types";
import { createShow } from "@test/factories";

import { MonthGrid } from "../components/MonthGrid";

vi.mock("@components/ReleaseActions", () => ({
  ReleaseMainAction: () => null,
  ReleaseMoreMenu: () => null,
}));

const MONDAY = 1;
const NOVEMBER = { year: 2026, month: 11 };

function release(id: string, overrides: Partial<FollowRelease> = {}): FollowRelease {
  return {
    releaseId: id,
    catalogAlbumId: `al-${id}`,
    title: `Title ${id}`,
    artistName: `Artist ${id}`,
    creditedArtist: null,
    catalogArtistId: `ar-${id}`,
    image: null,
    releaseDate: "2026-11-18",
    type: "album",
    explicit: false,
    autoRequest: false,
    state: "announced",
    reissue: false,
    ...overrides,
  };
}

interface MonthOptions {
  width?: number;
  shows?: Show[];
  hasCity?: boolean;
}

function renderMonth(
  releases: FollowRelease[],
  { width = 900, shows = [], hasCity = true }: MonthOptions = {},
  onMonthChange = vi.fn()
) {
  render(
    <MonthGrid
      month={NOVEMBER}
      firstDay={MONDAY}
      releases={releases}
      shows={shows}
      hasCity={hasCity}
      today="2026-11-18"
      width={width}
      onMonthChange={onMonthChange}
    />
  );
  return onMonthChange;
}

describe("MonthGrid", () => {
  it("starts the week where the locale does and marks the server's today", () => {
    renderMonth([]);

    const headers = screen.getAllByRole("columnheader");
    expect(headers).toHaveLength(7);
    expect(headers[0]).toHaveTextContent("Monday");
    expect(screen.getByRole("gridcell", { current: "date" })).toHaveAttribute("data-iso", "2026-11-18");
  });

  it("shows three chips for a busy day and counts the rest", () => {
    renderMonth(["a", "b", "c", "d", "e"].map((id) => release(id)));

    const cell = screen.getByRole("gridcell", { name: /November 18.*5 releases/ });
    expect(within(cell).getAllByRole("button", { name: /Artist/ })).toHaveLength(3);
    expect(within(cell).getByRole("button", { name: "+2 more" })).toBeInTheDocument();
  });

  it("names the day panel after the day it opens on", () => {
    renderMonth([release("a"), release("b")]);

    fireEvent.click(screen.getByRole("gridcell", { name: /November 18.*2 releases/ }));

    expect(screen.getByRole("dialog", { name: /November 18.*2 releases/ })).toBeInTheDocument();
  });

  it("does not draw an overflow button for a day that fits", () => {
    renderMonth([release("a"), release("b")]);

    expect(screen.queryByRole("button", { name: /more$/ })).not.toBeInTheDocument();
  });

  it("announces the month and how many releases it holds", () => {
    renderMonth([release("a"), release("b")]);

    expect(screen.getByRole("status")).toHaveTextContent("November 2026, 2 releases");
  });

  it("moves focus a day at a time with the arrow keys and asks for the next month at the edge", () => {
    const onMonthChange = renderMonth([]);
    const today = screen.getByRole("gridcell", { current: "date" });
    today.focus();

    fireEvent.keyDown(today, { key: "ArrowRight" });
    expect(document.activeElement).toHaveAttribute("data-iso", "2026-11-19");

    fireEvent.keyDown(document.activeElement ?? today, { key: "PageDown" });
    expect(onMonthChange).toHaveBeenCalledWith({ year: 2026, month: 12 });
  });

  it("keeps a single tab stop in the grid", () => {
    renderMonth([release("a")]);

    const stops = screen.getAllByRole("gridcell").filter((cell) => cell.getAttribute("tabindex") === "0");
    expect(stops).toHaveLength(1);
  });

  it("gives the compact grid short day cells and the wide grid tall ones, never both", () => {
    const wide = renderMonth([release("a")], { width: 900 });
    expect(wide).toBeDefined();
    const tall = screen.getAllByRole("gridcell")[0];
    expect(tall).toHaveClass("min-h-28");
    expect(tall).not.toHaveClass("min-h-12");
  });

  it("keeps the compact day cell from carrying the tall minimum height", () => {
    renderMonth([release("a")], { width: 400 });

    const short = screen.getAllByRole("gridcell")[0];
    expect(short).toHaveClass("min-h-12");
    expect(short).not.toHaveClass("min-h-28");
  });

  it("names a reissue as one on its chip and leaves the others alone", () => {
    renderMonth([release("a", { reissue: true }), release("b")]);

    expect(screen.getByRole("button", { name: "Artist a: Title a, Album, Reissue, Announced" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Artist b: Title b, Album, Announced" })).toBeInTheDocument();
  });

  it("says a release is a reissue in the day list", () => {
    renderMonth([release("a", { reissue: true }), release("b")], { width: 400 });

    expect(screen.getByText("by Artist a · Album · Reissue")).toBeInTheDocument();
    expect(screen.getByText("by Artist b · Album")).toBeInTheDocument();
  });

  it("swaps chips for dots and a day list when the container is narrow", () => {
    renderMonth([release("a"), release("b")], { width: 400 });

    expect(screen.queryByRole("button", { name: /Artist a/ })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Releases on/ })).toBeInTheDocument();
  });

  it("counts a day's shows beside its releases in the cell's name and in the month's", () => {
    renderMonth([release("a")], { shows: [createShow({ id: "s1" }), createShow({ id: "s2" })] });

    expect(screen.getByRole("gridcell", { name: /November 18, today, 1 release and 2 shows/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("November 2026, 1 release and 2 shows");
  });

  it("names a show's chip with its artist, its place and how far it is", () => {
    renderMonth([], { shows: [createShow({ isNew: true })] });

    const chip = screen.getByRole("button", {
      name: "Show: Daft Punk, Arena Monterrey · Monterrey, MX, New, 12 km from you",
    });
    expect(chip).toHaveTextContent("Daft Punk · Monterrey, MX");
  });

  it("lets a long chip wrap instead of cutting its text", () => {
    renderMonth([release("a", { artistName: "Banda MS de Sergio Lizárraga" })], {
      shows: [createShow({ artistName: "Banda MS de Sergio Lizárraga" })],
    });

    for (const text of screen.getAllByText(/Banda MS de Sergio Lizárraga/)) {
      expect(text).toHaveClass("break-words");
      expect(text).not.toHaveClass("truncate");
    }
  });

  it("opens the day on the one show that was clicked, with its ticket link", () => {
    renderMonth([release("a")], {
      shows: [
        createShow({ id: "s1" }),
        createShow({ id: "s2", artistName: "Justice", url: "https://tickets.example/s2" }),
      ],
    });

    fireEvent.click(screen.getByRole("button", { name: /^Show: Justice/ }));

    const panel = screen.getByRole("dialog");
    expect(within(panel).getByRole("heading", { name: /Releases and shows on .*November 18/ })).toBeInTheDocument();
    expect(within(panel).getByRole("link", { name: "Tickets for Justice on Nov 18, 2026" })).toHaveAttribute(
      "href",
      "https://tickets.example/s2"
    );
    expect(within(panel).queryByText("Daft Punk")).not.toBeInTheDocument();
    expect(within(panel).queryByText("Title a")).not.toBeInTheDocument();
  });

  it("opens the whole day from the cell, releases and shows together", () => {
    renderMonth([release("a")], { shows: [createShow()] });

    fireEvent.click(screen.getByRole("gridcell", { name: /November 18/ }));

    const panel = screen.getByRole("dialog");
    expect(within(panel).getByText("Title a")).toBeInTheDocument();
    expect(within(panel).getByText("Daft Punk")).toBeInTheDocument();
    expect(within(panel).getByText("Show on Nov 18, 2026")).toBeInTheDocument();
  });

  it("titles a day that only has shows after them", () => {
    renderMonth([], { shows: [createShow()] });

    fireEvent.click(screen.getByRole("gridcell", { name: /November 18/ }));

    expect(within(screen.getByRole("dialog")).getByRole("heading", { name: /^Shows on/ })).toBeInTheDocument();
  });

  it("dims a show outside the member's distance and says so, but only once a city is set", () => {
    renderMonth([], { shows: [createShow({ near: false, distanceKm: 900 })], hasCity: true });

    const far = screen.getByRole("button", { name: /Outside your distance/ });
    expect(far).toHaveClass("text-fg/60");
  });

  it("neither dims a show nor mentions distance while the member has no city", () => {
    renderMonth([], { shows: [createShow({ near: false, distanceKm: null })], hasCity: false });

    const chip = screen.getByRole("button", { name: "Show: Daft Punk, Arena Monterrey · Monterrey, MX" });
    expect(chip).not.toHaveClass("text-fg/60");
  });

  it("gives shows their share of a busy day's three chips and counts the rest", () => {
    renderMonth([release("a"), release("b")], {
      shows: [createShow({ id: "s1" }), createShow({ id: "s2", artistName: "Justice" })],
    });

    const cell = screen.getByRole("gridcell", { name: /2 releases and 2 shows/ });
    expect(within(cell).getAllByRole("button", { name: /^Artist/ })).toHaveLength(2);
    expect(within(cell).getAllByRole("button", { name: /^Show:/ })).toHaveLength(1);
    expect(within(cell).getByRole("button", { name: "+1 more" })).toBeInTheDocument();
  });

  it("lists a narrow day's shows under its releases", () => {
    renderMonth([release("a")], { width: 400, shows: [createShow()] });

    const region = screen.getByRole("region", { name: /Releases and shows on/ });
    expect(within(region).getByText("Title a")).toBeInTheDocument();
    expect(within(region).getByRole("link", { name: /Tickets for Daft Punk/ })).toBeInTheDocument();
  });
});
