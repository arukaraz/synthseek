import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const spies = vi.hoisted(() => ({
  addMutate: vi.fn(),
  createMutate: vi.fn(),
  openForTarget: vi.fn(),
  playlists: [] as { id: string; name: string; total_tracks: number }[],
}));

vi.mock("@hooks/api/queries/library/useEditablePlaylists", () => ({
  useEditablePlaylists: () => ({ items: spies.playlists, isLoading: false }),
}));

vi.mock("@hooks/api/mutations/playlists/useAddTracksToPlaylist", () => ({
  useAddTracksToPlaylist: () => ({ mutate: spies.addMutate, isPending: false }),
}));

vi.mock("@hooks/api/mutations/playlists/useCreatePlaylist", () => ({
  useCreatePlaylist: () => ({ mutate: spies.createMutate, isPending: false }),
}));

vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => ({ openForTarget: spies.openForTarget }),
}));

vi.mock("@features/content-detail", () => ({
  playlistLibraryTarget: (args: { id: string; name: string }) => ({ kind: "playlist", ...args }),
}));

import { DoneStep } from "../components/DoneStep";
import { usePlaylistHandoff } from "../hooks/usePlaylistHandoff";
import type { DoneStepProps } from "../types";
import { makeBatch, makeFile, makeOwnTags } from "./fixtures";

function HandoffDone(props: Omit<DoneStepProps, "handoff">) {
  const handoff = usePlaylistHandoff();
  return <DoneStep {...props} handoff={handoff} />;
}

function finishedBatch(overrides: Parameters<typeof makeBatch>[0] = {}) {
  return makeBatch({
    total_files: 3,
    imported_files: 2,
    already_in_library_files: 1,
    files: [
      makeFile({
        id: "a",
        original_name: "02 B.mp3",
        tag_title: "B",
        tag_album: "Dime La Razon",
        track_request_id: "t2",
      }),
      makeFile({
        id: "b",
        original_name: "01 A.mp3",
        tag_title: "A",
        tag_album: "Dime La Razon",
        track_request_id: "t1",
      }),
      makeFile({ id: "c", original_name: "03 C.mp3", status: "already_in_library", track_request_id: "t3" }),
    ],
    ...overrides,
  });
}

function renderDone(batch = finishedBatch()) {
  const props = { onBack: vi.fn(), onClose: vi.fn(), onRestart: vi.fn() };
  render(<HandoffDone batch={batch} {...props} />);
  return props;
}

describe("DoneStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    spies.playlists = [{ id: "pl-1", name: "Corridos", total_tracks: 58 }];
  });

  it("sums up the songs added and keeps Add to playlist off until a playlist is chosen", () => {
    renderDone();

    expect(screen.getByText("2 songs added to your library")).toBeInTheDocument();
    expect(screen.queryByText(/and 1 more/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to playlist" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Also add the 1 song you already had" })).toBeChecked();
  });

  it("adds the songs in file order, the held one last, to the chosen playlist", async () => {
    renderDone();

    await userEvent.click(screen.getByRole("radio", { name: /Corridos/ }));
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));

    expect(spies.addMutate).toHaveBeenCalledWith(
      { playlistId: "pl-1", trackIds: ["t1", "t2", "t3"] },
      expect.anything()
    );
  });

  it("leaves the held song out when the box is cleared", async () => {
    renderDone();

    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("radio", { name: /Corridos/ }));
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));

    expect(spies.addMutate).toHaveBeenCalledWith({ playlistId: "pl-1", trackIds: ["t1", "t2"] }, expect.anything());
  });

  it("creates a new playlist named after the shared album, then offers to open it", async () => {
    spies.createMutate.mockImplementation((_input, options: { onSuccess: (summary: unknown) => void }) =>
      options.onSuccess({ id: "pl-new", name: "Dime La Razon" })
    );
    const props = renderDone();

    await userEvent.click(screen.getByRole("radio", { name: "New playlist" }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Dime La Razon");
    await userEvent.click(screen.getByRole("button", { name: "Create playlist" }));

    expect(spies.createMutate).toHaveBeenCalledWith(
      { name: "Dime La Razon", trackIds: ["t1", "t2", "t3"] },
      expect.anything()
    );
    expect(screen.getByText('Created "Dime La Razon" with 3 songs.')).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Open playlist" }));
    expect(props.onClose).toHaveBeenCalled();
    expect(spies.openForTarget).toHaveBeenCalledWith(expect.objectContaining({ id: "pl-new" }));
  });

  it("offers the add again, preselected, for songs that land after the first add", async () => {
    spies.addMutate.mockImplementation((_input, options: { onSuccess: () => void }) => options.onSuccess());
    const batch = finishedBatch();
    const { rerender } = render(<HandoffDone batch={batch} onBack={vi.fn()} onClose={vi.fn()} onRestart={vi.fn()} />);
    await userEvent.click(screen.getByRole("radio", { name: /Corridos/ }));
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();

    const later = finishedBatch({
      imported_files: 3,
      files: [...batch.files, makeFile({ id: "d", original_name: "04 D.mp3", track_request_id: "t4" })],
    });
    rerender(<HandoffDone batch={later} onBack={vi.fn()} onClose={vi.fn()} onRestart={vi.fn()} />);

    expect(screen.getByRole("radio", { name: /Corridos/ })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));
    expect(spies.addMutate).toHaveBeenLastCalledWith({ playlistId: "pl-1", trackIds: ["t4"] }, expect.anything());
  });

  it("says the songs were already yours when the batch added none", () => {
    renderDone(
      makeBatch({
        total_files: 2,
        already_in_library_files: 2,
        files: [
          makeFile({ id: "a", status: "already_in_library", track_request_id: "t1" }),
          makeFile({ id: "b", status: "already_in_library", track_request_id: "t2" }),
        ],
      })
    );

    expect(screen.getByText("You already had all 2 songs")).toBeInTheDocument();
    expect(screen.queryByText(/matched to the catalog/)).not.toBeInTheDocument();
  });

  it("says how many songs were matched to the catalog", () => {
    renderDone();

    expect(screen.getByText("2 matched to the catalog")).toBeInTheDocument();
  });

  it("tells apart the songs kept with their own tags", () => {
    renderDone(
      finishedBatch({
        imported_files: 3,
        files: [
          makeFile({ id: "a", track_request_id: "t1" }),
          makeFile({ id: "b", track_request_id: "t2", own_tags: makeOwnTags({ title: "A", artist: "Me" }) }),
          makeFile({ id: "c", track_request_id: "t3", own_tags: makeOwnTags({ title: "B", artist: "Me" }) }),
          makeFile({ id: "d", status: "discarded", own_tags: makeOwnTags({ title: "C", artist: "Me" }) }),
        ],
      })
    );

    expect(screen.getByText("1 matched to the catalog · 2 kept as they are, under Audio file")).toBeInTheDocument();
  });

  it("sends the user back to Check from the waiting chip and from Back", async () => {
    const props = renderDone(finishedBatch({ status: "partial", pending_files: 1 }));

    await userEvent.click(screen.getByRole("button", { name: "1 file still needs your help" }));
    expect(props.onBack).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(props.onBack).toHaveBeenCalledTimes(2);
  });

  it("says nothing could be added and offers other files when every file failed", async () => {
    const props = renderDone(
      makeBatch({ total_files: 1, failed_files: 1, files: [makeFile({ status: "failed", error: "unreadable" })] })
    );

    expect(screen.getByRole("alert")).toHaveTextContent("None of these could be added");
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try other files" }));
    expect(props.onRestart).toHaveBeenCalled();
  });
});
