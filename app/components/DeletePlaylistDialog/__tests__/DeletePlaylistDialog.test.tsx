import { describe, expect, it, vi } from "vitest";

import { renderWithProviders, screen, waitFor } from "@test/test-utils";
import { useMutation } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

const settle = vi.hoisted(() => ({ resolve: (): void => undefined }));

vi.mock("@hooks/api/mutations/playlists/useDeletePlaylist", () => ({
  useDeletePlaylist: () =>
    useMutation({
      mutationFn: (_input: { playlistId: string }) =>
        new Promise<{ success: boolean }>((resolve) => {
          settle.resolve = () => resolve({ success: true });
        }),
    }),
}));

import { DeletePlaylistDialog } from "../DeletePlaylistDialog";

function Harness({ onDeleted }: { onDeleted: () => void }) {
  const [open, setOpen] = useState(true);
  return <DeletePlaylistDialog open={open} onOpenChange={setOpen} playlistId="pl-1" onDeleted={onDeleted} />;
}

describe("DeletePlaylistDialog", () => {
  it("tells its caller once the playlist is gone, after the dialog has already closed", async () => {
    const onDeleted = vi.fn();
    renderWithProviders(<Harness onDeleted={onDeleted} />);

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument());
    expect(onDeleted).not.toHaveBeenCalled();

    settle.resolve();

    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
  });
});
