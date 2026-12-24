import { describe, expect, it, vi } from "vitest";

import { renderWithProviders, screen, userEvent } from "@test/test-utils";

const dialog = vi.hoisted(() => vi.fn());
vi.mock("@components/DeletePlaylistDialog", () => ({
  DeletePlaylistDialog: (props: { open: boolean; playlistId: string; onDeleted?: () => void }) => {
    dialog(props);
    return props.open ? <div role="dialog">delete {props.playlistId}</div> : null;
  },
}));

import { WorkshopHeader } from "../WorkshopHeader";

function header(withRemoval: boolean) {
  const onDeleted = vi.fn();
  renderWithProviders(
    <WorkshopHeader
      name="Drive"
      cover={null}
      trackCount={0}
      minutes={0}
      inLibrary={0}
      removal={withRemoval ? { playlistId: "pl-1", onDeleted } : undefined}
      onExit={vi.fn()}
    />
  );
  return onDeleted;
}

describe("WorkshopHeader delete", () => {
  it("asks before deleting the playlist, through the same dialog the library menu opens", async () => {
    const onDeleted = header(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Delete playlist" }));

    expect(screen.getByRole("dialog")).toHaveTextContent("delete pl-1");
    expect(dialog).toHaveBeenLastCalledWith(expect.objectContaining({ open: true, onDeleted }));
  });

  it("offers no delete while the playlist does not exist yet", () => {
    header(false);

    expect(screen.queryByRole("button", { name: "Delete playlist" })).not.toBeInTheDocument();
  });
});
