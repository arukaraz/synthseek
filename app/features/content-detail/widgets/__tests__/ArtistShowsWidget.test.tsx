import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ArtistShows, ShowsLocation } from "@hooks/api/queries/concerts/types";
import { createShow, createShowCity } from "@test/factories";

const api = vi.hoisted(() => ({
  shows: undefined as ArtistShows | undefined,
  location: undefined as ShowsLocation | undefined,
  showsArgs: vi.fn(),
}));

vi.mock("@hooks/api/queries/concerts/useArtistShows", () => ({
  useArtistShows: (catalogArtistId: string) => {
    api.showsArgs(catalogArtistId);
    return { data: api.shows };
  },
}));

vi.mock("@hooks/api/queries/concerts/useShowsLocation", () => ({
  useShowsLocation: () => ({ data: api.location }),
}));

import { ArtistTourChip } from "../../components/ArtistShows";
import { ARTIST_SHOWS_SECTION_ID } from "../../constants";
import { ArtistShowsWidget } from "../ArtistShowsWidget";

const SOURCE = { name: "Ticketmaster" };

function tour(count: number) {
  return Array.from({ length: count }, (_unused, index) =>
    createShow({
      id: `show-${index}`,
      date: `2026-12-0${index + 1}`,
      venue: `Venue ${index + 1}`,
      url: `https://tickets.example/${index}`,
    })
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.shows = undefined;
  api.location = { city: createShowCity(), radiusKm: 300 };
});

describe("an artist's shows", () => {
  it("asks for the shows of the artist it was given", () => {
    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(api.showsArgs).toHaveBeenCalledWith("artist-1");
  });

  it("lists each show with its day, venue, town, distance and ticket page, and names the source", () => {
    api.shows = { following: true, source: SOURCE, shows: [createShow({ isNew: true })] };

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    const section = screen.getByRole("heading", { name: "Shows" }).closest("section");
    const row = within(section ?? document.body).getByRole("listitem");
    expect(row).toHaveTextContent("Nov");
    expect(row).toHaveTextContent("18");
    expect(row).toHaveTextContent("Arena Monterrey");
    expect(row).toHaveTextContent("Monterrey, MX");
    expect(row).toHaveTextContent("New · 12 km from you");
    expect(within(row).getByRole("link", { name: "Tickets for Daft Punk on Nov 18, 2026" })).toHaveAttribute(
      "href",
      "https://tickets.example/show-1"
    );
    expect(screen.getByText(/^Shows from Ticketmaster\./)).toBeInTheDocument();
  });

  it("draws nothing for an artist the member does not follow", () => {
    api.shows = { following: false, source: SOURCE, shows: [createShow()] };

    const { container } = render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("draws nothing on a server with no concert source", () => {
    api.shows = { following: true, source: null, shows: [] };

    const { container } = render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows three dates and the rest on request", async () => {
    api.shows = { following: true, source: SOURCE, shows: tour(5) };
    const user = userEvent.setup();

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "All 5 dates" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    await user.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("offers no expander for a tour that fits", () => {
    api.shows = { following: true, source: SOURCE, shows: tour(3) };

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /dates$/ })).not.toBeInTheDocument();
  });

  it("names a show with no venue after its town, once", () => {
    api.shows = { following: true, source: SOURCE, shows: [createShow({ venue: null })] };

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(screen.getAllByText("Monterrey, MX")).toHaveLength(1);
  });

  it("points a followed artist's member to Notifications for shows near their city while nothing is listed", () => {
    api.shows = { following: true, source: SOURCE, shows: [] };

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(
      screen.getByText(
        "No upcoming shows listed. A destination under Notifications can tell you when one is announced near Monterrey."
      )
    ).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("asks a member with no city to set one to hear about shows near them", () => {
    api.shows = { following: true, source: SOURCE, shows: [] };
    api.location = { city: null, radiusKm: 300 };

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(screen.getByText(/Set your city in Calendar/)).toBeInTheDocument();
  });

  it("points a member who chose Anywhere to Notifications for any show", () => {
    api.shows = { following: true, source: SOURCE, shows: [] };
    api.location = { city: createShowCity(), radiusKm: null };

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(
      screen.getByText(
        "No upcoming shows listed. A destination under Notifications can tell you when one is announced."
      )
    ).toBeInTheDocument();
  });

  it("promises no notice while the member's city and distance are not known", () => {
    api.shows = { following: true, source: SOURCE, shows: [] };
    api.location = undefined;

    render(<ArtistShowsWidget catalogArtistId="artist-1" />);

    expect(screen.getByText("No upcoming shows listed.")).toBeInTheDocument();
    expect(screen.queryByText(/can tell you/)).not.toBeInTheDocument();
  });
});

describe("the on-tour chip", () => {
  it("stays out for an artist with no listed show", () => {
    api.shows = { following: true, source: SOURCE, shows: [] };

    const { container } = render(<ArtistTourChip catalogArtistId="artist-1" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("counts the shows within the member's distance", () => {
    api.shows = {
      following: true,
      source: SOURCE,
      shows: [createShow({ id: "a" }), createShow({ id: "b" }), createShow({ id: "c", near: false, distanceKm: 900 })],
    };

    render(<ArtistTourChip catalogArtistId="artist-1" />);

    expect(screen.getByRole("button", { name: "On tour · 2 near you" })).toBeInTheDocument();
  });

  it("counts a show in the member's own city that came with no coordinates", () => {
    api.shows = { following: true, source: SOURCE, shows: [createShow({ distanceKm: null, near: true })] };

    render(<ArtistTourChip catalogArtistId="artist-1" />);

    expect(screen.getByRole("button", { name: "On tour · 1 near you" })).toBeInTheDocument();
  });

  it("calls no show near for a member who chose Anywhere, since every show is in range", () => {
    api.shows = { following: true, source: SOURCE, shows: [createShow(), createShow({ id: "b", distanceKm: 9000 })] };
    api.location = { city: createShowCity(), radiusKm: null };

    render(<ArtistTourChip catalogArtistId="artist-1" />);

    expect(screen.getByRole("button", { name: "On tour" })).toBeInTheDocument();
  });

  it("says only that the artist is on tour when no show is near", () => {
    api.shows = { following: true, source: SOURCE, shows: [createShow({ near: false, distanceKm: 900 })] };

    render(<ArtistTourChip catalogArtistId="artist-1" />);

    expect(screen.getByRole("button", { name: "On tour" })).toBeInTheDocument();
  });

  it("brings the shows section into view", async () => {
    api.shows = { following: true, source: SOURCE, shows: [createShow()] };
    const scrollIntoView = vi.fn();
    render(
      <>
        <ArtistTourChip catalogArtistId="artist-1" />
        <div id={ARTIST_SHOWS_SECTION_ID} ref={(node) => void (node && (node.scrollIntoView = scrollIntoView))} />
      </>
    );

    await userEvent.click(screen.getByRole("button", { name: /On tour/ }));

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
  });
});
