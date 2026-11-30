import { describe, expect, it, vi } from "vitest";

import { createLibraryController } from "@test/factories";
import { renderWithProviders, screen } from "@test/test-utils";
import enCommon from "@modules/i18n/messages/en/common.json";
import enLibrary from "@modules/i18n/messages/en/library.json";

vi.mock("../../ImportLibraryMenu", () => ({
  ImportLibraryMenu: () => <span data-testid="import-menu" />,
}));

import { VIEW_CONFIG } from "../../../constants";
import { ShelfTitleBar } from "../ShelfTitleBar";

const page = enLibrary.page;

describe("ShelfTitleBar", () => {
  it("counts the whole view when nothing narrows it", () => {
    renderWithProviders(<ShelfTitleBar controller={createLibraryController()} total={12} collapsed={false} />);

    expect(screen.getByRole("heading", { name: page.shelf.title })).toBeInTheDocument();
    expect(screen.getByText("12 tracks")).toBeVisible();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("folds the count away once the list scrolls, keeping the title, import and search", () => {
    renderWithProviders(<ShelfTitleBar controller={createLibraryController()} total={12} collapsed />);

    expect(screen.getByRole("heading", { name: page.shelf.title })).toBeInTheDocument();
    expect(screen.getByText("12 tracks")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("12 tracks")).toHaveClass("max-h-0");
    expect(screen.getByTestId("import-menu")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: page.toolbar.searchAria })).toBeInTheDocument();
  });

  it.each([
    ["tracks", false],
    ["albums", true],
  ] as const)("names the %s view beside the title only while folded: %s", (view, collapsed) => {
    renderWithProviders(
      <ShelfTitleBar
        controller={createLibraryController({ view, config: VIEW_CONFIG[view] })}
        total={3}
        collapsed={collapsed}
      />
    );
    const name = document.querySelector("[data-shelf-view]");

    expect(name).toHaveTextContent(page.tabs[view]);
    expect(name).toHaveAttribute("aria-hidden", String(!collapsed));
    expect(name).toHaveClass(collapsed ? "opacity-100" : "opacity-0");
  });

  it("shows an Add station icon button only when the view supplies one, and calls it", async () => {
    const onAddStation = vi.fn();
    const stations = createLibraryController({ view: "stations", config: VIEW_CONFIG.stations });
    const { user, rerender } = renderWithProviders(
      <ShelfTitleBar controller={stations} total={2} collapsed={false} onAddStation={onAddStation} />
    );

    await user.click(screen.getByRole("button", { name: enLibrary.stations.add.button }));
    expect(onAddStation).toHaveBeenCalledTimes(1);

    rerender(<ShelfTitleBar controller={stations} total={2} collapsed={false} />);
    expect(screen.queryByRole("button", { name: enLibrary.stations.add.button })).not.toBeInTheDocument();
  });

  it("counts stations and names the Live radio view", () => {
    const controller = createLibraryController({ view: "stations", config: VIEW_CONFIG.stations });
    renderWithProviders(<ShelfTitleBar controller={controller} total={2} collapsed />);

    expect(screen.getByText("2 stations")).toBeInTheDocument();
    expect(document.querySelector("[data-shelf-view]")).toHaveTextContent(page.tabs.stations);
  });

  it("speaks of matches once a filter narrows the view", () => {
    const controller = createLibraryController({
      view: "albums",
      config: VIEW_CONFIG.albums,
      filters: { genre: ["rock"] },
    });
    renderWithProviders(<ShelfTitleBar controller={controller} total={1} collapsed={false} />);

    expect(screen.getByText("1 album matches")).toBeInTheDocument();
  });

  it("keeps the search field open and speaks of matches while a search is applied", () => {
    renderWithProviders(
      <ShelfTitleBar controller={createLibraryController({ search: "abba" })} total={4} collapsed={false} />
    );

    expect(screen.getByText("4 tracks match")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("abba");
    expect(screen.getByRole("button", { name: page.toolbar.searchAria })).toHaveAttribute("aria-pressed", "true");
  });

  it("opens a focused search field from the search button", async () => {
    const { user } = renderWithProviders(
      <ShelfTitleBar controller={createLibraryController()} total={3} collapsed={false} />
    );

    const toggle = screen.getByRole("button", { name: page.toolbar.searchAria });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);

    const field = screen.getByRole("textbox");
    expect(field).toHaveFocus();
    expect(field).toHaveAttribute("placeholder", page.toolbar.searchTracks);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("closes the field and clears the search on Cancel", async () => {
    const controller = createLibraryController({ search: "abba" });
    const { user } = renderWithProviders(<ShelfTitleBar controller={controller} total={4} collapsed={false} />);

    await user.click(screen.getByRole("button", { name: enCommon.cancel }));

    expect(controller.setSearch).toHaveBeenCalledWith("");
  });

  it("closes the field from the search button when it is open with nothing typed", async () => {
    const controller = createLibraryController();
    const { user } = renderWithProviders(<ShelfTitleBar controller={controller} total={3} collapsed={false} />);
    const toggle = screen.getByRole("button", { name: page.toolbar.searchAria });

    await user.click(toggle);
    await user.click(toggle);

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(controller.setSearch).toHaveBeenCalledWith("");
  });

  it("empties the field and the search from the clear button, keeping focus in the field", async () => {
    const controller = createLibraryController();
    const { user } = renderWithProviders(<ShelfTitleBar controller={controller} total={3} collapsed={false} />);

    await user.click(screen.getByRole("button", { name: page.toolbar.searchAria }));
    expect(screen.queryByRole("button", { name: page.shelf.clearSearch })).not.toBeInTheDocument();
    await user.type(screen.getByRole("textbox"), "queen");

    await user.click(screen.getByRole("button", { name: page.shelf.clearSearch }));

    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(controller.setSearch).toHaveBeenCalledWith("");
  });
});
