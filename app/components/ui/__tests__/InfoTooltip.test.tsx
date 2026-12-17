import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders, screen, userEvent } from "@test/test-utils";

import { InfoTooltip } from "../InfoTooltip/InfoTooltip";

const pointer = vi.hoisted(() => ({ coarse: false }));

vi.mock("@hooks/ui/useMediaQuery", () => ({
  useMediaQuery: (query: string) => query === "(pointer: coarse)" && pointer.coarse,
}));

describe("InfoTooltip", () => {
  afterEach(() => {
    pointer.coarse = false;
  });

  it.each(["hover", "click"] as const)("rings the %s trigger when it is reached with the keyboard", (trigger) => {
    renderWithProviders(<InfoTooltip description="More about this" trigger={trigger} />);

    const button = screen.getByRole("button", { name: "More information" });

    expect(button).toHaveClass("focus-visible:ring-2", "focus-visible:ring-primary-400");
    expect(button.className).not.toMatch(/(^|\s)ring-2/);
  });

  it("opens on a tap on a touch screen when no trigger is named", async () => {
    pointer.coarse = true;
    renderWithProviders(<InfoTooltip description="More about this" />);

    await userEvent.click(screen.getByRole("button", { name: "More information" }));

    expect(await screen.findByRole("dialog")).toHaveTextContent("More about this");
  });

  it("stays a hover tooltip with a mouse when no trigger is named", async () => {
    renderWithProviders(<InfoTooltip description="More about this" />);

    await userEvent.click(screen.getByRole("button", { name: "More information" }));

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens on a tap on a touch screen even where hover was asked for", async () => {
    pointer.coarse = true;
    renderWithProviders(<InfoTooltip description="More about this" trigger="hover" />);

    await userEvent.click(screen.getByRole("button", { name: "More information" }));

    expect(await screen.findByRole("dialog")).toHaveTextContent("More about this");
  });

  it("opens on a click with a mouse where click was asked for", async () => {
    renderWithProviders(<InfoTooltip description="More about this" trigger="click" />);

    await userEvent.click(screen.getByRole("button", { name: "More information" }));

    expect(await screen.findByRole("dialog")).toHaveTextContent("More about this");
  });
});
