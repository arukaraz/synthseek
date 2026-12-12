import { describe, expect, it, vi } from "vitest";

import { createLibraryController } from "@test/factories";
import { renderWithProviders, screen, within } from "@test/test-utils";
import enComponents from "@modules/i18n/messages/en/components.json";
import enLibrary from "@modules/i18n/messages/en/library.json";

import { VIEW_CONFIG } from "../../../constants";
import { ShelfSortSheet } from "../ShelfSortSheet";
import type { ShelfSortSheetProps } from "../types";

const sortNames = enLibrary.page.sort;
const tabs = enLibrary.page.tabs;
const defaultView = enLibrary.page.defaultView;
const order = enComponents.filterSort;

function startsWith(prefix: string) {
  return (accessibleName: string) => accessibleName.startsWith(prefix);
}

describe("ShelfSortSheet", () => {
  it("lists the view's sort options, marking the current one", async () => {
    const controller = createLibraryController({ view: "albums", config: VIEW_CONFIG.albums, sort: "year" });
    renderSheet({ controller });

    const sheet = await screen.findByRole("dialog");
    expect(
      within(sheet)
        .getAllByText(tabs.albums)
        .filter((node) => !node.closest("button"))
    ).toHaveLength(1);
    expect(within(sheet).queryByRole("button", { name: sortNames.duration })).not.toBeInTheDocument();
    expect(within(sheet).getByRole("button", { name: sortNames.year })).toHaveAttribute("aria-pressed", "true");
    expect(within(sheet).getByRole("button", { name: sortNames.newest })).toHaveAttribute("aria-pressed", "false");
  });

  it("applies the sort option that is picked", async () => {
    const controller = createLibraryController();
    const { user } = renderSheet({ controller });

    await user.click(await screen.findByRole("button", { name: sortNames.duration }));

    expect(controller.setSort).toHaveBeenCalledWith("duration");
  });

  it("shows the effective order and applies the one that is picked", async () => {
    const controller = createLibraryController({ effectiveDirection: "desc" });
    const { user } = renderSheet({ controller });

    const ascending = await screen.findByRole("button", { name: order.ascending });
    const descending = screen.getByRole("button", { name: order.descending });
    expect(descending).toHaveAttribute("aria-pressed", "true");
    expect(ascending).toHaveAttribute("aria-pressed", "false");

    await user.click(ascending);
    expect(controller.setDir).toHaveBeenLastCalledWith("asc");

    await user.click(descending);
    expect(controller.setDir).toHaveBeenLastCalledWith("desc");
  });

  it("offers the three play-count sorts to whoever opens it", async () => {
    renderSheet();

    const sheet = await screen.findByRole("dialog");
    for (const name of [sortNames.lastPlayed, sortNames.myPlays, sortNames.allPlays]) {
      expect(within(sheet).getByRole("button", { name: startsWith(name) })).toBeInTheDocument();
    }
  });

  it("renders nothing while closed", () => {
    renderSheet({ open: false });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("marks the view the library opens on and says the choice is the account's", async () => {
    renderSheet({ defaultView: "albums" });

    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText(defaultView.opensOn)).toBeInTheDocument();
    expect(within(sheet).getByText(defaultView.scope)).toBeInTheDocument();
    expect(within(sheet).getByRole("button", { name: currentLabel(tabs.albums) })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(within(sheet).getByRole("button", { name: setLabel(tabs.artists) })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("sets the tapped view as the default and closes the sheet", async () => {
    const onOpenChange = vi.fn();
    const onSetDefaultView = vi.fn();
    const { user } = renderSheet({ onOpenChange, onSetDefaultView });

    await user.click(await screen.findByRole("button", { name: setLabel(tabs.playlists) }));

    expect(onSetDefaultView).toHaveBeenCalledWith("playlists");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("only closes the sheet when the tapped view is already the default", async () => {
    const onOpenChange = vi.fn();
    const onSetDefaultView = vi.fn();
    const { user } = renderSheet({ onOpenChange, onSetDefaultView });

    await user.click(await screen.findByRole("button", { name: currentLabel(tabs.tracks) }));

    expect(onSetDefaultView).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

function setLabel(view: string) {
  return defaultView.set.replace("{{view}}", view);
}

function currentLabel(view: string) {
  return defaultView.current.replace("{{view}}", view);
}

function renderSheet(props: Partial<ShelfSortSheetProps> = {}) {
  return renderWithProviders(
    <ShelfSortSheet
      controller={createLibraryController()}
      open
      onOpenChange={vi.fn()}
      defaultView="tracks"
      onSetDefaultView={vi.fn()}
      {...props}
    />
  );
}
