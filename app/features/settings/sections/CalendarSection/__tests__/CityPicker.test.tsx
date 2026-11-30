import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createShowCity } from "@test/factories";
import { FakeFollowServer } from "@test/follow-server";

import { CityPicker } from "../components/CityPicker";

function renderPicker(desktop: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: desktop }))
  );
  const onPick = vi.fn();
  const server = new FakeFollowServer().on("concerts.searchCities", () => ({
    cities: [
      createShowCity(),
      createShowCity({ id: "3530597", name: "Monterrey", region: "Casanare", countryCode: "CO" }),
    ],
  }));
  render(<CityPicker onPick={onPick} />, { wrapper: server.wrapper() });
  return { onPick, server, user: userEvent.setup() };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CityPicker", () => {
  it("is ready to type in as soon as it opens on a desktop", () => {
    renderPicker(true);

    expect(screen.getByRole("combobox", { name: "Search a city" })).toHaveFocus();
  });

  it("leaves the keyboard down on a phone until the field is tapped", () => {
    renderPicker(false);

    expect(screen.getByRole("combobox", { name: "Search a city" })).not.toHaveFocus();
  });

  it("does not search for a single letter", async () => {
    const { server, user } = renderPicker(true);

    await user.type(screen.getByRole("combobox"), "m");
    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(server.callsTo("concerts.searchCities")).toHaveLength(0);
  });

  it("tells two cities of one name apart by region and country, and hands back the id of the one picked", async () => {
    const { onPick, user } = renderPicker(true);

    await user.type(screen.getByRole("combobox"), "monte");
    expect(await screen.findByRole("option", { name: "Monterrey, Nuevo León, MX" })).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "Monterrey, Casanare, CO" }));

    expect(onPick).toHaveBeenCalledWith("3530597", "pointer");
  });

  it("writes each city out whole, never cut short with an ellipsis", async () => {
    const { user } = renderPicker(true);

    await user.type(screen.getByRole("combobox"), "monte");
    const city = await screen.findByText("Monterrey, Nuevo León, MX");

    expect(city).not.toHaveClass("truncate");
  });
});
