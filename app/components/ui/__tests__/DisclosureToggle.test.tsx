import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders, screen } from "@test/test-utils";

import { DisclosureToggle } from "../DisclosureToggle";

describe("DisclosureToggle", () => {
  it("names what it opens, says whether it is open, and points at the panel", async () => {
    const onToggle = vi.fn();
    const { rerender } = renderWithProviders(
      <DisclosureToggle expanded={false} onToggle={onToggle} name="song.mp3" controls="panel-1" />
    );

    const closed = screen.getByRole("button", { name: "Show details of song.mp3" });
    expect(closed).toHaveAttribute("aria-expanded", "false");
    expect(closed).toHaveAttribute("aria-controls", "panel-1");
    await userEvent.click(closed);
    expect(onToggle).toHaveBeenCalledOnce();

    rerender(<DisclosureToggle expanded onToggle={onToggle} name="song.mp3" controls="panel-1" />);
    expect(screen.getByRole("button", { name: "Hide details of song.mp3" })).toHaveAttribute("aria-expanded", "true");
  });
});
