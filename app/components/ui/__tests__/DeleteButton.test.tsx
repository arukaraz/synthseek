import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders, screen } from "@test/test-utils";

import { DeleteButton } from "../DeleteButton";

describe("DeleteButton", () => {
  it("draws an icon-only delete in red, named by its label, and runs its action", async () => {
    const onClick = vi.fn();
    renderWithProviders(<DeleteButton iconOnly label="Remove song.mp3" onClick={onClick} />);

    const button = screen.getByRole("button", { name: "Remove song.mp3" });
    expect(button).toHaveClass("text-destructive-vivid", "bg-destructive-tint/10");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("keeps the ghost shape and the size a site asks for", () => {
    renderWithProviders(<DeleteButton iconOnly shape="ghost" size="lg" label="Delete widget" />);

    const button = screen.getByRole("button", { name: "Delete widget" });
    expect(button).toHaveClass("text-destructive-vivid", "bg-transparent", "size-7.5");
  });

  it.each([
    ["ghost", "hover:bg-destructive/10"],
    ["outline", "border-destructive/60"],
    ["solid", "bg-destructive"],
  ] as const)("draws a labelled %s delete in red with its text", (shape, shapeClass) => {
    renderWithProviders(<DeleteButton shape={shape} label="Empty the bin" />);

    const button = screen.getByRole("button", { name: "Empty the bin" });
    expect(button.className).toContain(shapeClass);
    expect(button.className).toMatch(/text-destructive/);
  });

  it("swaps the trash icon for a spinner while busy", () => {
    renderWithProviders(<DeleteButton label="Remove" busy />);

    expect(screen.getByRole("button", { name: "Remove" }).querySelector(".animate-spin")).not.toBeNull();
  });
});
