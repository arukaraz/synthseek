import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@components/ui/Tooltip";
import type { ShowsLocation } from "@hooks/api/queries/concerts/types";
import { createShowCity } from "@test/factories";
import { FakeFollowServer } from "@test/follow-server";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import { CalendarFilters } from "../components/CalendarFilters";
import type { CalendarFiltersProps } from "../components/types";

const MONTERREY: ShowsLocation = { city: createShowCity(), radiusKm: 300 };
const GUADALAJARA = createShowCity({ id: "4005539", name: "Guadalajara", region: "Jalisco" });

function server(): FakeFollowServer {
  return new FakeFollowServer()
    .on("artistFollow.preferences", () => ({
      types: { album: true, ep: true, single: false },
      requiresApproval: false,
    }))
    .on("concerts.searchCities", () => ({ cities: [GUADALAJARA] }))
    .on("concerts.setLocation", () => MONTERREY)
    .on("concerts.location", () => MONTERREY);
}

function renderFilters(overrides: Partial<CalendarFiltersProps> = {}, fake = server()) {
  const props: CalendarFiltersProps = {
    releasesShown: true,
    showsShown: true,
    releaseCount: 7,
    showCount: 2,
    showsAvailability: "ready",
    location: MONTERREY,
    locationFailed: false,
    onReleasesShown: vi.fn(),
    onShowsShown: vi.fn(),
    ...overrides,
  };
  render(
    <TooltipProvider>
      <CalendarFilters {...props} />
    </TooltipProvider>,
    { wrapper: fake.wrapper() }
  );
  return { props, fake, user: userEvent.setup() };
}

describe("CalendarFilters", () => {
  it("counts what each chip puts on the calendar", () => {
    renderFilters();

    expect(screen.getByRole("button", { name: "Releases 7" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Shows 2" })).toBeInTheDocument();
  });

  it("reads off in place of the count once a kind is switched off", () => {
    renderFilters({ showsShown: false, showCount: 0 });

    expect(screen.getByRole("button", { name: "Shows off" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Releases 7" })).toBeInTheDocument();
  });

  it("shows the Shows chip disabled on a server with no concert source, and says on hover where to add one", async () => {
    const { user } = renderFilters({ showsAvailability: "missing" });
    const chip = screen.getByRole("button", { name: "Shows" });

    expect(chip).toHaveAttribute("aria-disabled", "true");
    expect(chip.querySelector(".cursor-not-allowed")).not.toBeNull();
    expect(chip.querySelector(".cursor-pointer")).toBeNull();
    await user.hover(chip);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Shows aren't set up on this server. An administrator can add a concert source in Settings > Metadata."
    );
    await user.click(chip);
    expect(screen.queryByRole("dialog", { name: "Shows" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Releases 7" })).toBeInTheDocument();
  });

  it("leaves the Shows chip out until the server has said whether shows are set up", () => {
    renderFilters({ showsAvailability: "pending" });

    expect(screen.queryByRole("button", { name: /^Shows/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Releases 7" })).toBeInTheDocument();
  });

  it("says on hover which shows the member is told about", () => {
    renderFilters();

    expect(screen.getByRole("button", { name: "Shows 2" })).toHaveAttribute("title", "Within 300 km of Monterrey");
  });

  it("is where the settings search lands, each chip for its own entry", () => {
    renderFilters();

    expect(screen.getByRole("button", { name: "Releases 7" })).toHaveAttribute("data-anchor-target", "release-types");
    expect(screen.getByRole("button", { name: "Shows 2" })).toHaveAttribute("data-anchor-target", "shows-near-you");
  });

  it("keeps the calendar switch and the release types in the releases menu", async () => {
    const { props, user } = renderFilters();

    await user.click(screen.getByRole("button", { name: "Releases 7" }));
    const menu = screen.getByRole("dialog", { name: "Releases" });

    expect(within(menu).getByRole("group", { name: "Release types" })).toBeInTheDocument();
    await user.click(within(menu).getByRole("switch", { name: "Show on the calendar" }));
    expect(props.onReleasesShown).toHaveBeenCalledWith(false);
    expect(props.onShowsShown).not.toHaveBeenCalled();
  });

  it("says under each calendar switch that it only holds in this browser", async () => {
    const { user } = renderFilters();

    await user.click(screen.getByRole("button", { name: "Releases 7" }));
    expect(
      within(screen.getByRole("dialog", { name: "Releases" })).getByText(
        "From the artists you follow. Only in this browser."
      )
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Shows 2" }));
    expect(
      within(screen.getByRole("dialog", { name: "Shows" })).getByText(
        "Concerts of the artists you follow. Only in this browser."
      )
    ).toBeInTheDocument();
  });

  it("switches shows back on from their own menu", async () => {
    const { props, user } = renderFilters({ showsShown: false });

    await user.click(screen.getByRole("button", { name: "Shows off" }));
    await user.click(within(screen.getByRole("dialog", { name: "Shows" })).getByRole("switch"));

    expect(props.onShowsShown).toHaveBeenCalledWith(true);
  });

  it("marks the distance in use and saves another as soon as it is picked, keeping the city", async () => {
    const { fake, user } = renderFilters();

    await user.click(screen.getByRole("button", { name: "Shows 2" }));
    const distances = within(screen.getByRole("group", { name: "Distance" }));

    expect(distances.getByRole("button", { name: "300 km" })).toHaveAttribute("aria-pressed", "true");
    expect(distances.getByRole("button", { name: "Anywhere" })).toHaveAttribute("aria-pressed", "false");
    await user.click(distances.getByRole("button", { name: "500 km" }));

    await waitFor(() => expect(fake.callsTo("concerts.setLocation")).toHaveLength(1));
    expect(fake.callsTo("concerts.setLocation")[0]?.input).toEqual({ cityId: "3995465", radiusKm: 500 });
  });

  it("saves Anywhere as no distance at all", async () => {
    const { fake, user } = renderFilters();

    await user.click(screen.getByRole("button", { name: "Shows 2" }));
    await user.click(screen.getByRole("button", { name: "Anywhere" }));

    await waitFor(() => expect(fake.callsTo("concerts.setLocation")).toHaveLength(1));
    expect(fake.callsTo("concerts.setLocation")[0]?.input).toEqual({ cityId: "3995465", radiusKm: null });
  });

  it("names the city in use and saves the one picked from a search, keeping the distance", async () => {
    const { fake, user } = renderFilters();

    await user.click(screen.getByRole("button", { name: "Shows 2" }));
    expect(screen.getByText("Monterrey, Nuevo León, MX")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Change city" }));
    await user.type(screen.getByRole("combobox", { name: "Search a city" }), "guada");
    await user.click(await screen.findByRole("option", { name: "Guadalajara, Jalisco, MX" }));

    await waitFor(() => expect(fake.callsTo("concerts.setLocation")).toHaveLength(1));
    expect(fake.callsTo("concerts.setLocation")[0]?.input).toEqual({ cityId: "4005539", radiusKm: 300 });
    expect(fake.callsTo("concerts.searchCities").at(-1)?.input).toEqual({ query: "guada" });
    expect(screen.queryByRole("combobox", { name: "Search a city" })).not.toBeInTheDocument();
  });

  it("leaves the keyboard on the city button once a city is picked, since the search it was in is gone", async () => {
    const { user } = renderFilters();

    await user.click(screen.getByRole("button", { name: "Shows 2" }));
    await user.click(screen.getByRole("button", { name: "Change city" }));
    await user.type(screen.getByRole("combobox", { name: "Search a city" }), "guada");
    await screen.findByRole("option", { name: "Guadalajara, Jalisco, MX" });
    await user.keyboard("{Enter}");

    expect(screen.queryByRole("combobox", { name: "Search a city" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change city" })).toHaveFocus();
  });

  it("leaves focus alone when the city was picked with a pointer, so no focus ring appears that was not there", async () => {
    const { user } = renderFilters();

    await user.click(screen.getByRole("button", { name: "Shows 2" }));
    await user.click(screen.getByRole("button", { name: "Change city" }));
    await user.type(screen.getByRole("combobox", { name: "Search a city" }), "guada");
    await user.click(await screen.findByRole("option", { name: "Guadalajara, Jalisco, MX" }));

    expect(screen.queryByRole("combobox", { name: "Search a city" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change city" })).not.toHaveFocus();
  });

  it("asks a member with no city to set one", async () => {
    const { user } = renderFilters({ location: { city: null, radiusKm: 300 } });

    await user.click(screen.getByRole("button", { name: "Shows 2" }));

    expect(screen.getByText("No city set")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Set city" })).toBeInTheDocument();
  });

  it("holds the city and distance controls until the member's place has loaded", async () => {
    const { fake, user } = renderFilters({ location: undefined });

    await user.click(screen.getByRole("button", { name: "Shows 2" }));

    expect(screen.getByRole("button", { name: "Set city" })).toBeDisabled();
    for (const choice of within(screen.getByRole("group", { name: "Distance" })).getAllByRole("button")) {
      expect(choice).toBeDisabled();
      expect(choice).toHaveAttribute("aria-pressed", "false");
    }
    expect(fake.callsTo("concerts.setLocation")).toHaveLength(0);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says so when the member's place could not be loaded, in place of the distance hint", async () => {
    const { user } = renderFilters({ location: undefined, locationFailed: true });

    await user.click(screen.getByRole("button", { name: "Shows 2" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load your city and distance.");
    expect(screen.queryByText(/Decides which shows you get a notice for/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Set city" })).toBeDisabled();
  });
});
