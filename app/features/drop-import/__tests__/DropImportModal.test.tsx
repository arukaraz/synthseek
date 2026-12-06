import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DropImportBatchWithFiles } from "../types";

const spies = vi.hoisted(() => ({
  batch: { data: undefined as DropImportBatchWithFiles | undefined, isError: false },
  batchIds: [] as (string | null)[],
  addMutate: vi.fn(),
  cancel: vi.fn(),
  isUploading: false,
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ currentUser: { id: "user-a" } }),
}));

vi.mock("@hooks/api", () => ({
  useDropImportBatch: (batchId: string | null) => {
    spies.batchIds.push(batchId);
    return batchId === null ? { data: undefined, isError: false } : spies.batch;
  },
  useDropImportUpload: () => ({
    upload: vi.fn(),
    cancel: spies.cancel,
    isUploading: spies.isUploading,
    progress: null,
  }),
  useDiscardDropImportFile: () => ({ mutate: vi.fn(), isPending: false }),
  useMatchDropImportFile: () => ({ mutate: vi.fn(), isPending: false }),
  useResolveDropImportCollision: () => ({ mutate: vi.fn(), isPending: false }),
  useSearchContent: () => ({ data: undefined, isLoading: false, isError: false }),
}));

vi.mock("@hooks/api/queries/library/useEditablePlaylists", () => ({
  useEditablePlaylists: () => ({ items: [{ id: "pl-1", name: "Corridos", total_tracks: 58 }], isLoading: false }),
}));

vi.mock("@hooks/api/mutations/playlists/useAddTracksToPlaylist", () => ({
  useAddTracksToPlaylist: () => ({ mutate: spies.addMutate, isPending: false }),
}));

vi.mock("@hooks/api/mutations/playlists/useCreatePlaylist", () => ({
  useCreatePlaylist: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => ({ openForTarget: vi.fn() }),
}));

vi.mock("@features/content-detail", () => ({
  playlistLibraryTarget: vi.fn(),
}));

import { MINIMIZED_BATCH_STORAGE_KEY } from "../constants";
import { DropImportModal } from "../DropImportModal";
import { makeBatch, makeFile } from "./fixtures";

function currentStep(): string | null {
  return document.querySelector("[aria-current=step]")?.textContent ?? null;
}

describe("DropImportModal", () => {
  beforeEach(() => {
    spies.batchIds = [];
    spies.batch.data = undefined;
    spies.batch.isError = false;
    spies.isUploading = false;
    spies.cancel.mockClear();
    window.localStorage.clear();
  });

  it("opens on Upload with no batch and reads none", () => {
    render(<DropImportModal open onOpenChange={vi.fn()} />);

    expect(currentStep()).toBe("Upload");
    expect(screen.getByRole("button", { name: "Upload audio files" })).toBeInTheDocument();
    expect(spies.batchIds.every((id) => id === null)).toBe(true);
  });

  it("opens a linked batch on Check while a file waits, and moves to Done on Skip for now", async () => {
    spies.batch.data = makeBatch({
      status: "partial",
      total_files: 2,
      imported_files: 1,
      pending_files: 1,
      files: [makeFile({ track_request_id: "t1" }), makeFile({ id: "b", status: "pending_match" })],
    });
    render(<DropImportModal open onOpenChange={vi.fn()} initialBatchId="batch-1" />);

    expect(spies.batchIds).toContain("batch-1");
    expect(currentStep()).toBe("Check");
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
    await userEvent.click(screen.getByRole("button", { name: "Skip for now" }));

    expect(currentStep()).toBe("Done");
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("All done.");
    await userEvent.click(screen.getByRole("button", { name: "1 file still needs your help" }));
    expect(currentStep()).toBe("Check");
  });

  it("goes back from Done to look at Check when nothing waits, and forward again with Continue", async () => {
    spies.batch.data = makeBatch({
      status: "completed",
      total_files: 1,
      imported_files: 1,
      files: [makeFile({ track_request_id: "t1" })],
    });
    render(<DropImportModal open onOpenChange={vi.fn()} initialBatchId="batch-1" />);
    expect(currentStep()).toBe("Done");

    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(currentStep()).toBe("Check");
    expect(screen.queryByText("Everything else is done.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skip for now" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(currentStep()).toBe("Done");
  });

  it("keeps the chosen playlist across a trip back to Check and offers only the song that landed later", async () => {
    spies.addMutate.mockImplementation((_input, options: { onSuccess: () => void }) => options.onSuccess());
    const first = makeFile({ track_request_id: "t1" });
    spies.batch.data = makeBatch({
      status: "partial",
      total_files: 2,
      imported_files: 1,
      pending_files: 1,
      files: [first, makeFile({ id: "b", original_name: "02 B.mp3", status: "pending_match" })],
    });
    const { rerender } = render(<DropImportModal open onOpenChange={vi.fn()} initialBatchId="batch-1" />);
    await userEvent.click(screen.getByRole("button", { name: "Skip for now" }));
    await userEvent.click(screen.getByRole("radio", { name: /Corridos/ }));
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));
    await userEvent.click(screen.getByRole("button", { name: "1 file still needs your help" }));
    expect(currentStep()).toBe("Check");

    spies.batch.data = makeBatch({
      total_files: 2,
      imported_files: 2,
      files: [first, makeFile({ id: "b", original_name: "02 B.mp3", track_request_id: "t2" })],
    });
    rerender(<DropImportModal open onOpenChange={vi.fn()} initialBatchId="batch-1" />);

    expect(currentStep()).toBe("Done");
    expect(screen.getByRole("radio", { name: /Corridos/ })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));
    expect(spies.addMutate).toHaveBeenLastCalledWith({ playlistId: "pl-1", trackIds: ["t2"] }, expect.anything());
  });

  it("closes from Check without a skip while the batch still runs, leaving the batch in the dock", async () => {
    const onOpenChange = vi.fn();
    spies.batch.data = makeBatch({ status: "processing", total_files: 1, files: [makeFile({ status: "importing" })] });
    render(<DropImportModal open onOpenChange={onOpenChange} initialBatchId="batch-1" />);

    expect(screen.queryByRole("button", { name: "Skip for now" })).not.toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-1");
  });

  it("minimizes a batch into the dock from the header button", async () => {
    const onOpenChange = vi.fn();
    spies.batch.data = makeBatch({ status: "processing", total_files: 1, files: [makeFile({ status: "importing" })] });
    render(<DropImportModal open onOpenChange={onOpenChange} initialBatchId="batch-1" />);

    await userEvent.click(screen.getByRole("button", { name: "Minimize" }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-1");
  });

  it("offers no minimize before a batch exists", () => {
    render(<DropImportModal open onOpenChange={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Minimize" })).not.toBeInTheDocument();
  });

  it("forgets the minimized batch when a finished batch is closed", async () => {
    window.localStorage.setItem(MINIMIZED_BATCH_STORAGE_KEY, "user-a/batch-1");
    const onOpenChange = vi.fn();
    spies.batch.data = makeBatch({
      total_files: 1,
      imported_files: 1,
      files: [makeFile({ track_request_id: "t1" })],
    });
    render(<DropImportModal open onOpenChange={onOpenChange} initialBatchId="batch-1" />);

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("");
  });

  it("asks before closing while files upload, and only stops the upload on confirmation", async () => {
    spies.isUploading = true;
    const onOpenChange = vi.fn();
    render(<DropImportModal open onOpenChange={onOpenChange} />);

    expect(screen.queryByRole("button", { name: "Minimize" })).not.toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
    expect(screen.getByText("Stop the upload?")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Keep uploading" }));
    expect(spies.cancel).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Stop upload" }));
    expect(spies.cancel).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("makes the browser confirm leaving the page only while files upload", () => {
    spies.isUploading = true;
    const { rerender } = render(<DropImportModal open onOpenChange={vi.fn()} />);

    const during = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(during);
    expect(during.defaultPrevented).toBe(true);

    spies.isUploading = false;
    rerender(<DropImportModal open onOpenChange={vi.fn()} />);
    const after = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });
});
