import { RequestStatus } from "@api/__generated__/types";
import { render, screen, userEvent } from "@test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { makeRequestsTrack } from "../../../__tests__/factories";
import { TrackTitleCell } from "../TrackTitleCell";
import type { LinkedHome } from "../types";

vi.mock("@hooks/api/queries/useActiveReleases", () => ({
  useTrackRelease: () => null,
}));

vi.mock("@hooks/api/queries/useHeldCopy", () => ({ useHeldCopy: () => null }));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: false, currentUser: { id: "user-1" } }),
}));

const pointer = vi.hoisted(() => ({ coarse: false }));

vi.mock("@hooks/ui/useMediaQuery", () => ({
  useMediaQuery: () => pointer.coarse,
}));

function renderCell(
  overrides: Parameters<typeof makeRequestsTrack>[0] = {},
  expanded = false,
  home: LinkedHome | null = null
) {
  const onToggle = vi.fn();
  render(<TrackTitleCell track={makeRequestsTrack(overrides)} home={home} expanded={expanded} onToggle={onToggle} />);
  return { onToggle };
}

describe("TrackTitleCell", () => {
  it("names the album a linked song lives on", () => {
    renderCell({ title: "Midnight City" }, false, {
      id: "alb-home",
      name: "Hurry Up, We're Dreaming",
      artist: null,
      songs: null,
    });

    expect(screen.getByText("On Hurry Up, We're Dreaming")).toBeInTheDocument();
  });

  it("tells a same-named edition apart by its song count", () => {
    renderCell({ title: "Faith" }, false, { id: "alb-12", name: "After Hours (Deluxe)", artist: null, songs: 12 });

    expect(screen.getByText("On After Hours (Deluxe)")).toBeInTheDocument();
    expect(screen.getByText("· 12 songs")).toBeInTheDocument();
  });

  it("tells apart an album of the same name by another artist by naming that artist", () => {
    renderCell({ title: "Take Ya Home" }, false, {
      id: "alb-lbw",
      name: "Take Ya Home",
      artist: "Lil Bow Wow",
      songs: null,
    });

    expect(screen.getByText("On Take Ya Home")).toBeInTheDocument();
    expect(screen.getByText("· Lil Bow Wow")).toBeInTheDocument();
  });

  it("keeps a same-named edition's song count out of the part a narrow screen cuts", () => {
    renderCell({ title: "Faith" }, false, { id: "alb-12", name: "After Hours (Deluxe)", artist: null, songs: 12 });

    expect(screen.getByText("· 12 songs").closest(".truncate")).toBeNull();
    expect(screen.getByText("On After Hours (Deluxe)")).toHaveClass("truncate");
  });

  it("opens the explanation of a linked song with a tap on a touch screen", async () => {
    pointer.coarse = true;
    try {
      renderCell({ title: "Faith" }, false, { id: "alb-home", name: "After Hours", artist: null, songs: null });

      await userEvent.click(screen.getByRole("button", { name: "More information" }));

      expect(await screen.findByRole("dialog", { name: "More information" })).toHaveTextContent(
        /already had this song on After Hours/
      );
    } finally {
      pointer.coarse = false;
    }
  });

  it("names no other album for the request's own song", () => {
    renderCell({ title: "Midnight City" });

    expect(screen.queryByText(/^On /)).not.toBeInTheDocument();
  });

  it("names the track and its artist inside the button that opens its details", () => {
    renderCell({ title: "Midnight City", credited_artist: "M83" });

    const toggle = screen.getByRole("button", { name: /^Midnight City.*M83/ });
    expect(toggle).not.toHaveAttribute("aria-label");
    expect(toggle).toHaveTextContent("Midnight City");
    expect(toggle).toHaveTextContent("M83");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("offers to hide the details once they are open", () => {
    renderCell({ title: "Midnight City" }, true);

    const toggle = screen.getByRole("button", { name: /^Midnight City/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("calls onToggle when the title is clicked", async () => {
    const { onToggle } = renderCell();

    await userEvent.click(screen.getByRole("button", { name: /^A Song/ }));

    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("marks an explicit track", () => {
    renderCell({ explicit: true });

    expect(screen.getByTitle("Explicit")).toHaveTextContent("E");
  });

  it("marks nothing on a clean track", () => {
    renderCell({ explicit: false });

    expect(screen.queryByTitle("Explicit")).not.toBeInTheDocument();
  });

  it("dims the title for a complete track", () => {
    renderCell({ status: RequestStatus.enum.complete });

    expect(screen.getByText("A Song").parentElement).toHaveClass("text-fg/80");
  });

  it("further dims the title for a failed or cancelled track", () => {
    renderCell({ status: RequestStatus.enum.cancelled });

    expect(screen.getByText("A Song").parentElement).toHaveClass("text-fg/50");
  });

  it("uses the default emphasis for a queued track", () => {
    renderCell({ status: RequestStatus.enum.queued });

    expect(screen.getByText("A Song").parentElement).toHaveClass("text-fg/90");
  });

  it("carries the status inline for the narrow layout", () => {
    renderCell({ status: RequestStatus.enum.failed });

    expect(screen.getByText("Failed")).toBeInTheDocument();
  });
});
