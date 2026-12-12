import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { House } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { FilterSortDropdown } from "../FilterSortDropdown";
import { TooltipProvider } from "../Tooltip";

const OPTIONS = [
  { value: "all", label: "All" },
  { value: "rock", label: "Rock" },
];

function renderMenu(onFilter = vi.fn()) {
  render(
    <FilterSortDropdown
      filter={{ value: "all", onChange: onFilter, options: OPTIONS, sectionLabel: "Category" }}
      filterGroups={[
        {
          id: "state",
          label: "State",
          value: "any",
          onChange: vi.fn(),
          options: [{ value: "any", label: "Any" }],
        },
      ]}
    />
  );
}

describe("FilterSortDropdown columns", () => {
  it("draws the filter as the first column beside the filter groups", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole("button", { name: /Filter and sort/ }));

    const menu = within(await screen.findByRole("menu"));
    const category = menu.getByRole("group", { name: "Category" });
    const state = menu.getByRole("group", { name: "State" });
    expect(category.compareDocumentPosition(state) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("starts the name of the trigger with the text it draws", () => {
    renderMenu();

    const trigger = screen.getByRole("button", { name: /Filter and sort/ });

    expect(trigger.getAttribute("aria-label")?.startsWith(trigger.textContent ?? "")).toBe(true);
    expect(trigger.textContent).not.toBe("");
  });

  it("hands back the option picked in that column", async () => {
    const user = userEvent.setup();
    const onFilter = vi.fn();
    renderMenu(onFilter);

    await user.click(screen.getByRole("button", { name: /Filter and sort/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: "Rock" }));

    expect(onFilter).toHaveBeenCalledWith("rock");
  });
});

describe("FilterSortDropdown option action", () => {
  function renderWithAction(onSelect = vi.fn(), onFilter = vi.fn()) {
    render(
      <TooltipProvider>
        <FilterSortDropdown
          filter={{
            value: "all",
            onChange: onFilter,
            options: OPTIONS,
            sectionLabel: "Category",
            optionAction: {
              icon: House,
              activeValue: "all",
              label: (value, active) => (active ? `${value} is pinned` : `Pin ${value}`),
              onSelect,
            },
            note: "Pinned for you",
          }}
        />
      </TooltipProvider>
    );
  }

  it("runs the action of the option beside it and keeps the menu open without picking the option", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onFilter = vi.fn();
    renderWithAction(onSelect, onFilter);

    await user.click(screen.getByRole("button", { name: /Filter and sort/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Pin rock" }));

    expect(onSelect).toHaveBeenCalledWith("rock");
    expect(onFilter).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("does nothing from the action of the option it already marks", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithAction(onSelect);

    await user.click(screen.getByRole("button", { name: /Filter and sort/ }));
    await user.click(await screen.findByRole("menuitem", { name: "all is pinned" }));

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("shows the note under the options", async () => {
    const user = userEvent.setup();
    renderWithAction();

    await user.click(screen.getByRole("button", { name: /Filter and sort/ }));

    expect(within(await screen.findByRole("menu")).getByText("Pinned for you")).toBeInTheDocument();
  });
});
