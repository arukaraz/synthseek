import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ShowsCalendar } from "@hooks/api/queries/concerts/types";
import { createShow, createShowCity } from "@test/factories";
import { FakeFollowServer, FakeServerFailure } from "@test/follow-server";

const session = vi.hoisted(() => ({ isAdmin: false }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/settings/calendar/calendar",
  useSearchParams: () => new URLSearchParams("month=2026-11"),
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: session.isAdmin, currentUser: null, isLoading: false }),
}));

vi.mock("@components/ReleaseActions", () => ({
  ReleaseMainAction: () => null,
  ReleaseMoreMenu: () => null,
}));

import { TooltipProvider } from "@components/ui/Tooltip";

import { CALENDAR_SHOWS_STORAGE_KEY, CALENDAR_VIEW_STORAGE_KEY } from "../constants";
import { ReleasesSection } from "../ReleasesSection";

const RELEASE = {
  releaseId: "r1",
  catalogAlbumId: "al-1",
  title: "Discovery",
  artistName: "Daft Punk",
  creditedArtist: null,
  catalogArtistId: "artist-1",
  image: null,
  releaseDate: "2026-11-18",
  type: "album",
  explicit: false,
  autoRequest: false,
  state: "announced",
  reissue: false,
};

const WITH_SOURCE: ShowsCalendar = {
  shows: [createShow({ artistName: "Justice", date: "2026-11-20" })],
  source: { name: "Ticketmaster" },
};

function serverWith(shows: () => ShowsCalendar, followed = 3): FakeFollowServer {
  return new FakeFollowServer()
    .on("artistFollow.calendar", () => ({ items: [RELEASE], today: "2026-11-18", lastCheckedAt: null }))
    .on("artistFollow.list", () => ({
      items: [],
      matching: followed,
      total: followed,
      withAutoRequest: 0,
      page: 1,
      pageSize: 50,
    }))
    .on("artistFollow.preferences", () => ({
      types: { album: true, ep: true, single: true },
      requiresApproval: false,
    }))
    .on("concerts.calendar", shows)
    .on("concerts.location", () => ({ city: createShowCity(), radiusKm: 300 }));
}

function renderSection(fake: FakeFollowServer) {
  render(
    <TooltipProvider>
      <ReleasesSection />
    </TooltipProvider>,
    { wrapper: fake.wrapper() }
  );
  return { fake, user: userEvent.setup() };
}

beforeEach(() => {
  window.localStorage.clear();
  session.isAdmin = false;
});

describe("ReleasesSection", () => {
  it("puts the month's shows on the calendar beside its releases and names where they come from", async () => {
    const { fake } = renderSection(serverWith(() => WITH_SOURCE));

    expect(await screen.findByRole("button", { name: /^Show: Justice/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Daft Punk: Discovery/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Shows 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Releases 1" })).toBeInTheDocument();
    expect(screen.getByText("Shows from Ticketmaster")).toBeInTheDocument();
    expect(fake.callsTo("concerts.calendar")[0]?.input).toEqual({ from: "2026-11-01", to: "2026-11-30" });
  });

  it("says shows are not set up, with the Shows chip disabled, on a server with no concert source", async () => {
    renderSection(serverWith(() => ({ shows: [], source: null })));

    expect(await screen.findByText("Shows aren't set up on this server.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Shows" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.queryByRole("link", { name: "Open Metadata settings" })).not.toBeInTheDocument();
    expect(screen.queryByText(/^Shows from/)).not.toBeInTheDocument();
  });

  it("offers the concert source's setting to an administrator", async () => {
    session.isAdmin = true;
    renderSection(serverWith(() => ({ shows: [], source: null })));

    expect(await screen.findByRole("link", { name: "Open Metadata settings" })).toHaveAttribute(
      "href",
      "/settings/metadata#connections.enrichment.ticketmasterApiKey"
    );
  });

  it("keeps the releases on the calendar when the shows fail to load, and says so", async () => {
    renderSection(
      serverWith(() => {
        throw new FakeServerFailure("boom");
      })
    );

    expect(await screen.findByText("Couldn't load shows.")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /^Daft Punk: Discovery/ })).toBeInTheDocument();
    expect(screen.queryByText("Shows aren't set up on this server.")).not.toBeInTheDocument();
  });

  it("keeps the shows on the calendar when the releases fail to load, and offers to retry them", async () => {
    renderSection(
      serverWith(() => WITH_SOURCE).on("artistFollow.calendar", () => {
        throw new FakeServerFailure("boom");
      })
    );

    expect(await screen.findByText("Couldn't load releases.")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /^Show: Justice/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Daft Punk: Discovery/ })).not.toBeInTheDocument();
  });

  it("takes the releases off the calendar when a later load of them fails, and keeps the shows", async () => {
    let failing = false;
    renderSection(
      serverWith(() => WITH_SOURCE).on("artistFollow.calendar", () => {
        if (failing) throw new FakeServerFailure("boom");
        return { items: [RELEASE], today: "2026-11-18", lastCheckedAt: null };
      })
    );
    expect(await screen.findByRole("button", { name: /^Daft Punk: Discovery/ })).toBeInTheDocument();

    failing = true;
    act(() => {
      window.dispatchEvent(new Event("visibilitychange"));
    });

    expect(await screen.findByText("Couldn't load releases.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Daft Punk: Discovery/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Show: Justice/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Releases 0" })).toBeInTheDocument();
  });

  it("draws no calendar under the releases error when there is no show to keep on it", async () => {
    renderSection(
      serverWith(() => ({ shows: [], source: { name: "Ticketmaster" } })).on("artistFollow.calendar", () => {
        throw new FakeServerFailure("boom");
      })
    );

    expect(await screen.findByText("Couldn't load releases.")).toBeInTheDocument();
    expect(await screen.findByText("Shows from Ticketmaster")).toBeInTheDocument();
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("takes shows off the calendar when their switch goes off, and remembers it in this browser", async () => {
    const { user } = renderSection(serverWith(() => WITH_SOURCE));

    await user.click(await screen.findByRole("button", { name: "Shows 1" }));
    await user.click(within(screen.getByRole("dialog", { name: "Shows" })).getByRole("switch"));

    await waitFor(() => expect(screen.queryByRole("button", { name: /^Show: Justice/ })).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Shows off" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Daft Punk: Discovery/ })).toBeInTheDocument();
    expect(window.localStorage.getItem(CALENDAR_SHOWS_STORAGE_KEY)).toBe("off");
  });

  it("starts with shows off when this browser remembers them off", async () => {
    window.localStorage.setItem(CALENDAR_SHOWS_STORAGE_KEY, "off");
    renderSection(serverWith(() => WITH_SOURCE));

    expect(await screen.findByRole("button", { name: /^Daft Punk: Discovery/ })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Shows off" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Show: Justice/ })).not.toBeInTheDocument();
  });

  it("lists a show under its day in the list view, with its ticket link", async () => {
    window.localStorage.setItem(CALENDAR_VIEW_STORAGE_KEY, "list");
    renderSection(serverWith(() => WITH_SOURCE));

    const day = await screen.findByRole("region", { name: "Fri, Nov 20" });
    expect(within(day).getByText("Justice")).toBeInTheDocument();
    expect(within(day).getByText("Arena Monterrey · Monterrey, MX")).toBeInTheDocument();
    expect(within(day).getByRole("link", { name: "Tickets for Justice on Nov 20, 2026" })).toHaveAttribute(
      "href",
      "https://tickets.example/show-1"
    );
  });

  it("reads each day of the list view as a list of its own, with every row an item of it", async () => {
    window.localStorage.setItem(CALENDAR_VIEW_STORAGE_KEY, "list");
    renderSection(serverWith(() => WITH_SOURCE));

    const day = await screen.findByRole("region", { name: "Fri, Nov 20" });
    const rows = within(day).getAllByRole("listitem");

    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row.parentElement).toHaveAttribute("role", "list");
    expect(day.parentElement).not.toHaveAttribute("role", "list");
  });

  it("keeps the filters within reach of a member who follows nobody yet", async () => {
    renderSection(serverWith(() => WITH_SOURCE, 0));

    expect(await screen.findByText("Follow artists to fill your calendar.")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /^Shows/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Releases/ })).toBeInTheDocument();
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });
});
