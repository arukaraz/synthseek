import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { createPlayerActions, createPlayerView } from "@test/factories";
import { mockMatchMedia } from "@test/mocks";

import { PlayerBar } from "../PlayerBar";
import { PlayerMoreMenu } from "../PlayerMoreMenu";
import { RatingButton } from "../RatingButton";
import { StageRating } from "../StageRating";
import type { PlayerView } from "../types";

beforeEach(() => {
  mockMatchMedia(true);
});

async function openedMenu(overrides: Partial<PlayerView>) {
  const actions = createPlayerActions();
  const user = userEvent.setup();
  render(<PlayerMoreMenu view={createPlayerView(overrides)} actions={actions} compact />);
  await user.click(screen.getByRole("button", { name: /^More/ }));
  await screen.findByRole("menu");
  return { actions, user };
}

describe("the Rating row of the More menu", () => {
  it("rates from the compact menu and stays open", async () => {
    const { actions, user } = await openedMenu({ mode: "compact", rating: 2 });

    await user.click(screen.getByRole("menuitemradio", { name: "4 stars" }));

    expect(actions.setRating).toHaveBeenCalledWith(4);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("clears the rating from the star already given", async () => {
    const { actions, user } = await openedMenu({ mode: "compact", rating: 2 });

    await user.click(screen.getByRole("menuitemradio", { name: "2 stars, press again to clear" }));

    expect(actions.setRating).toHaveBeenCalledWith(null);
  });

  it.each(["normal", "mini"] as const)("has no Rating row in %s mode", async (mode) => {
    await openedMenu({ mode });

    expect(screen.queryByRole("menuitemradio")).toBeNull();
  });
});

describe("the star of the player bar", () => {
  it("swaps for the five stars and sends the picked one", async () => {
    const actions = createPlayerActions();
    const user = userEvent.setup();
    render(<RatingButton view={createPlayerView({ rating: 4 })} actions={actions} />);

    await user.click(screen.getByRole("button", { name: "Rating 4" }));
    expect(screen.queryByRole("button", { name: "Rating 4" })).toBeNull();
    await user.click(screen.getByRole("radio", { name: "5 stars" }));

    expect(actions.setRating).toHaveBeenCalledWith(5);
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });
});

describe("the star on the player bar by placement", () => {
  it("sits on the dock bar and leaves the header bar to the menu", () => {
    const view = createPlayerView({ rating: 4 });
    const actions = createPlayerActions();

    const dock = render(<PlayerBar view={view} actions={actions} placement="dock" />);
    expect(screen.getAllByRole("button", { name: "Rating 4" }).length).toBeGreaterThan(0);
    dock.unmount();

    render(<PlayerBar view={view} actions={actions} placement="header" />);
    expect(screen.queryByRole("button", { name: "Rating 4" })).toBeNull();
  });
});

describe("the stars of the fullscreen player", () => {
  it("says whose rating it is and rates in place", async () => {
    const actions = createPlayerActions();
    render(<StageRating view={createPlayerView()} actions={actions} />);
    expect(screen.getByText("Not rated")).toBeInTheDocument();

    await userEvent.setup().click(screen.getByRole("radio", { name: "3 stars" }));

    expect(actions.setRating).toHaveBeenCalledWith(3);
  });
});
