import { beforeEach, describe, expect, it, vi } from "vitest";

import { fireEvent, render, screen, userEvent } from "@test/test-utils";
import { rateTrack } from "@test/mocks/ratings.mock";

import { RateName } from "../RateName";

vi.mock("@hooks/api/mutations/playback", async () => await import("@test/mocks/ratings.mock"));

beforeEach(() => {
  rateTrack.mockReset();
});

function row(trackId: string | null, rating: number | null, onRowClick = vi.fn()) {
  return (
    <div onClick={onRowClick}>
      <RateName trackId={trackId} title="Faro" rating={rating}>
        <span>Faro</span>
      </RateName>
      <button type="button">Elsewhere</button>
    </div>
  );
}

const badge = () => screen.getByRole("button", { name: /Rate Faro|Change the rating/ });
const picker = () => screen.queryByRole("radiogroup", { name: "Rate Faro" });

describe("RateName", () => {
  it("adds nothing to a row that is not in the library", () => {
    render(row(null, null));

    expect(screen.queryByRole("button", { name: /Rate Faro/ })).toBeNull();
  });

  it("opens the five stars from the badge and sends the picked one, without clicking the row", async () => {
    const onRowClick = vi.fn();
    render(row("t1", null, onRowClick));
    const user = userEvent.setup();

    await user.click(badge());
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    await user.click(screen.getByRole("radio", { name: "3 stars" }));

    expect(rateTrack).toHaveBeenCalledWith({ trackId: "t1", rating: 3 });
    expect(picker()).toBeNull();
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("clears the rating when the current star is pressed again", async () => {
    render(row("t1", 4));
    const user = userEvent.setup();

    await user.click(badge());
    await user.click(screen.getByRole("radio", { name: "4 stars, press again to clear" }));

    expect(rateTrack).toHaveBeenCalledWith({ trackId: "t1", rating: null });
  });

  it("closes on Escape without rating, keeps the key from the dialog behind, and returns focus", async () => {
    const behind = vi.fn();
    document.addEventListener("keydown", behind, true);
    render(row("t1", 2));
    const user = userEvent.setup();

    await user.click(badge());
    expect(screen.getByRole("radio", { name: /^2 stars/ })).toHaveFocus();
    await user.keyboard("{Escape}");

    expect(picker()).toBeNull();
    expect(rateTrack).not.toHaveBeenCalled();
    expect(behind).not.toHaveBeenCalled();
    expect(badge()).toHaveFocus();
    document.removeEventListener("keydown", behind, true);
  });

  it("moves between stars with the arrows and rates only on confirm", async () => {
    render(row("t1", null));
    const user = userEvent.setup();

    badge().focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(rateTrack).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");

    expect(rateTrack).toHaveBeenCalledWith({ trackId: "t1", rating: 3 });
    expect(badge()).toHaveFocus();
  });

  it("closes on a press outside and on a scroll", async () => {
    render(row("t1", null));
    const user = userEvent.setup();

    await user.click(badge());
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(picker()).toBeNull();

    await user.click(badge());
    fireEvent.scroll(window);
    expect(picker()).toBeNull();
    expect(rateTrack).not.toHaveBeenCalled();
  });

  it("does not carry the open picker over to another track in the same row", async () => {
    const { rerender } = render(row("t1", null));

    await userEvent.setup().click(badge());
    expect(picker()).not.toBeNull();
    rerender(row("t2", null));

    expect(picker()).toBeNull();
  });
});
