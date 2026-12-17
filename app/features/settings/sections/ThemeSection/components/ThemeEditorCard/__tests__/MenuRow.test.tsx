import { render, screen, userEvent } from "@test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { MenuRow } from "../MenuRow";

const pointer = vi.hoisted(() => ({ coarse: false }));

vi.mock("@hooks/ui/useMediaQuery", () => ({
  useMediaQuery: (query: string) => query === "(pointer: coarse)" && pointer.coarse,
}));

describe("MenuRow", () => {
  it("opens the note of a row with a tap on a touch screen", async () => {
    pointer.coarse = true;
    try {
      render(
        <MenuRow label="Surface" tip="The colour behind every card.">
          <span>control</span>
        </MenuRow>
      );

      await userEvent.click(screen.getByRole("button", { name: /Surface/ }));

      expect(await screen.findByRole("dialog")).toHaveTextContent("The colour behind every card.");
    } finally {
      pointer.coarse = false;
    }
  });
});
