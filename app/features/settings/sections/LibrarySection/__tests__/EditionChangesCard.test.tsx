import { beforeEach, describe, expect, it, vi } from "vitest";

import type { EditionChange } from "@hooks/api/queries/library/types";
import { renderWithProviders, screen, within } from "@test/test-utils";

const changes = vi.hoisted(() => ({
  data: undefined as EditionChange[] | undefined,
  isLoading: false,
  isError: false,
}));
const device = vi.hoisted(() => ({ phone: false }));

vi.mock("@hooks/api/queries/useAlbumEditions", () => ({
  useEditionChanges: () => ({ data: changes.data, isLoading: changes.isLoading, isError: changes.isError }),
}));

vi.mock("@hooks/ui/useMediaQuery", () => ({ useMediaQuery: () => device.phone }));

vi.mock("@features/library/components/ChangeEditionDialog", () => ({
  ChangeEditionDialog: ({ albumId, onClose }: { albumId: string; onClose: () => void }) => (
    <button type="button" onClick={onClose}>
      dialog-for-{albumId}
    </button>
  ),
}));

import { EditionChangesCard } from "../EditionChangesCard";

function change(overrides: Partial<EditionChange>): EditionChange {
  return {
    id: "c1",
    reason: "arrival",
    at: new Date(Date.now() - 2 * 60 * 60 * 1000),
    from: { albumId: "alb-13", externalId: "e13", name: "A Girl Like Me", tracks: 13 },
    to: { albumId: "alb-14", externalId: "e14", name: "A Girl Like Me", tracks: 14 },
    moves: [
      { trackId: "t1", title: "SOS", fromExternalId: "e13", toExternalId: "e14" },
      { trackId: "t2", title: "Pon de Replay (Full Phatt Remix)", fromExternalId: "e13", toExternalId: null },
    ],
    ...overrides,
  };
}

describe("EditionChangesCard", () => {
  beforeEach(() => {
    changes.data = [change({})];
    changes.isLoading = false;
    changes.isError = false;
    device.phone = false;
  });

  it("describes what the log is and that no file moves", () => {
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("Edition changes")).toBeInTheDocument();
    expect(screen.getByText("Albums whose songs moved to another edition.")).toBeInTheDocument();
    expect(
      screen.getByText("Your files stay where they are. Only the album they show under changes.")
    ).toBeInTheDocument();
  });

  it("lists a change with the edition it was on, the one it is on, how many songs and why", () => {
    renderWithProviders(<EditionChangesCard />);

    const row = screen.getByText("A new file arrived").closest("tr");
    if (row === null) throw new Error("expected a table row");
    expect(within(row).getByText("A Girl Like Me (13 songs)")).toBeInTheDocument();
    expect(within(row).getByText("A Girl Like Me (14 songs)")).toBeInTheDocument();
    expect(within(row).getByText("2")).toBeInTheDocument();
  });

  it.each([
    ["arrival", "A new file arrived"],
    ["library_check", "Library check"],
    ["chosen", "Chosen by you"],
  ] as const)("names the %s reason", (reason, label) => {
    changes.data = [change({ reason })];
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("opens the moved songs, and shows a song with no place on the new edition as an extra", async () => {
    const { user } = renderWithProviders(<EditionChangesCard />);

    expect(screen.queryByText("SOS")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show the songs of A Girl Like Me" }));

    expect(screen.getByText("SOS")).toBeInTheDocument();
    expect(screen.getByText(/Pon de Replay/)).toHaveTextContent("(extra)");
    expect(screen.getByText("2h ago")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Hide the songs of A Girl Like Me" }));

    expect(screen.queryByText("SOS")).not.toBeInTheDocument();
  });

  it("opens the change dialog for the album it is on now", async () => {
    const { user } = renderWithProviders(<EditionChangesCard />);

    await user.click(screen.getByRole("button", { name: "Change the edition of A Girl Like Me" }));

    expect(screen.getByRole("button", { name: "dialog-for-alb-14" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "dialog-for-alb-14" }));

    expect(screen.queryByRole("button", { name: "dialog-for-alb-14" })).not.toBeInTheDocument();
  });

  it("hides Change when the album it is on now is gone", () => {
    changes.data = [change({ to: { albumId: null, externalId: "e14", name: "A Girl Like Me", tracks: 14 } })];
    renderWithProviders(<EditionChangesCard />);

    expect(screen.queryByRole("button", { name: /Change the edition of/ })).not.toBeInTheDocument();
  });

  it("says no album has changed edition when the log is empty", () => {
    changes.data = [];
    renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("No album has changed edition.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("shows a loading state and an error state", () => {
    changes.data = undefined;
    changes.isLoading = true;
    const view = renderWithProviders(<EditionChangesCard />);

    expect(screen.getByText("Loading the edition changes")).toBeInTheDocument();

    changes.isLoading = false;
    changes.isError = true;
    view.rerender(<EditionChangesCard />);

    expect(screen.getByText("The edition changes could not be loaded.")).toBeInTheDocument();
  });

  describe("on a phone", () => {
    beforeEach(() => {
      device.phone = true;
    });

    it("lists the changes instead of a table", () => {
      renderWithProviders(<EditionChangesCard />);

      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      expect(screen.getByText("From A Girl Like Me (13 songs) to A Girl Like Me (14 songs)")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "2 songs · A new file arrived · 2h ago" })).toHaveAttribute(
        "aria-expanded",
        "false"
      );
    });

    it("opens the moved songs and the change dialog", async () => {
      const { user } = renderWithProviders(<EditionChangesCard />);

      await user.click(screen.getByRole("button", { name: "2 songs · A new file arrived · 2h ago" }));
      expect(screen.getByText("SOS")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Change the edition of A Girl Like Me" }));
      expect(screen.getByRole("button", { name: "dialog-for-alb-14" })).toBeInTheDocument();
    });
  });
});
