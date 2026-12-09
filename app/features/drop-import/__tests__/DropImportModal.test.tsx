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

vi.mock(
  "@modules/providers/AuthProvider",
  async () => (await import("../components/ReviewStep/__tests__/apiHooks")).authProvider
);

vi.mock("@hooks/api", async () => ({
  ...(await import("../components/ReviewStep/__tests__/apiHooks")).apiHooks,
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

import { resetApiHooks, steps } from "../components/ReviewStep/__tests__/apiHooks";
import { MINIMIZED_BATCH_STORAGE_KEY } from "../constants";
import { DropImportModal } from "../DropImportModal";
import { makeBatch, makeFile, makeMatch } from "./fixtures";

function currentStep(): string | null {
  return document.querySelector("[aria-current=step]")?.textContent ?? null;
}

function readyFile(id: string) {
  return makeFile({ id, original_name: `${id}.mp3`, status: "ready", match: makeMatch(), identified_by: "both" });
}

function waitingFile(id: string) {
  return makeFile({ id, original_name: `${id}.mp3`, status: "pending_match" });
}

function addedFile(id: string, requestId: string) {
  return makeFile({ id, original_name: `${id}.mp3`, track_request_id: requestId });
}

function reviewBatch() {
  return makeBatch({
    status: "review",
    total_files: 2,
    pending_files: 1,
    ready_files: 1,
    files: [readyFile("a"), waitingFile("b")],
  });
}

function partialBatch() {
  return makeBatch({
    status: "partial",
    total_files: 2,
    imported_files: 1,
    pending_files: 1,
    files: [addedFile("a", "t1"), waitingFile("b")],
  });
}

function show(batch: DropImportBatchWithFiles, onOpenChange = vi.fn()) {
  spies.batch.data = batch;
  const view = render(<DropImportModal open onOpenChange={onOpenChange} initialBatchId="batch-1" />);
  return {
    onOpenChange,
    update: (next: DropImportBatchWithFiles) => {
      spies.batch.data = next;
      view.rerender(<DropImportModal open onOpenChange={onOpenChange} initialBatchId="batch-1" />);
    },
  };
}

describe("DropImportModal", () => {
  beforeEach(() => {
    resetApiHooks();
    spies.batchIds = [];
    spies.batch.data = undefined;
    spies.batch.isError = false;
    spies.isUploading = false;
    window.localStorage.clear();
  });

  it("opens on Upload with no batch and reads none", () => {
    render(<DropImportModal open onOpenChange={vi.fn()} />);

    expect(currentStep()).toBe("Upload");
    expect(screen.getByRole("button", { name: "Upload audio files" })).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
      "Add music files from your computer. A .zip works too."
    );
    expect(spies.batchIds.every((id) => id === null)).toBe(true);
  });

  it("says a linked upload could not be loaded", () => {
    spies.batch.isError = true;
    render(<DropImportModal open onOpenChange={vi.fn()} initialBatchId="batch-1" />);

    expect(spies.batchIds).toContain("batch-1");
    expect(screen.getByText("This upload could not be loaded.")).toBeInTheDocument();
  });

  it("holds an upload on Check until Add is pressed, then lands on Done when it is added", async () => {
    const view = show(reviewBatch());

    expect(currentStep()).toBe("Check");
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
      "Check what we found. Nothing is added until you press Add."
    );

    await userEvent.click(screen.getByRole("button", { name: "Add 1 song" }));
    expect(steps.confirm).toHaveBeenCalledWith({ batchId: "batch-1" });

    view.update(
      makeBatch({
        status: "processing",
        total_files: 2,
        pending_files: 1,
        files: [{ ...readyFile("a"), status: "importing" }, waitingFile("b")],
      })
    );
    expect(currentStep()).toBe("Check");
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("Adding your songs.");

    view.update(partialBatch());
    expect(currentStep()).toBe("Done");
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("All done.");
  });

  it("describes an upload whose files are still being read", () => {
    show(
      makeBatch({
        status: "processing",
        total_files: 1,
        files: [makeFile({ id: "a", original_name: "a.mp3", status: "received" })],
      })
    );

    expect(currentStep()).toBe("Check");
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
      "Reading your files. What needs you shows up as each one is read."
    );
  });

  it("opens a finished upload on Done, goes to Check from the waiting chip and forward with Continue", async () => {
    show(partialBatch());

    expect(currentStep()).toBe("Done");
    await userEvent.click(screen.getByRole("button", { name: "1 file still needs your help" }));

    expect(currentStep()).toBe("Check");
    expect(screen.queryByRole("button", { name: /^Add \d+ song/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(currentStep()).toBe("Done");
  });

  it("goes back from Done to look at Check when nothing waits", async () => {
    show(makeBatch({ status: "completed", total_files: 1, imported_files: 1, files: [addedFile("a", "t1")] }));
    expect(currentStep()).toBe("Done");

    await userEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(currentStep()).toBe("Check");
    expect(screen.getByRole("button", { name: "Continue" })).toBeInTheDocument();
  });

  it("lands on Done after a later Add even when Check was opened by hand before", async () => {
    const view = show(partialBatch());
    await userEvent.click(screen.getByRole("button", { name: "1 file still needs your help" }));

    view.update(
      makeBatch({
        status: "review",
        total_files: 2,
        imported_files: 1,
        ready_files: 1,
        files: [addedFile("a", "t1"), readyFile("b")],
      })
    );
    expect(currentStep()).toBe("Check");
    await userEvent.click(screen.getByRole("button", { name: "Add 1 song" }));

    view.update(
      makeBatch({
        status: "completed",
        total_files: 2,
        imported_files: 2,
        files: [addedFile("a", "t1"), addedFile("b", "t2")],
      })
    );

    expect(currentStep()).toBe("Done");
  });

  it("stays on Check when a finished upload opened by hand goes back to review", async () => {
    const view = show(partialBatch());
    await userEvent.click(screen.getByRole("button", { name: "1 file still needs your help" }));

    view.update(
      makeBatch({
        status: "review",
        total_files: 2,
        imported_files: 1,
        ready_files: 1,
        files: [addedFile("a", "t1"), readyFile("b")],
      })
    );
    view.update(partialBatch());

    expect(currentStep()).toBe("Check");
  });

  it("keeps the chosen playlist across a trip back to Check and offers only the song that landed later", async () => {
    spies.addMutate.mockImplementation((_input, options: { onSuccess: () => void }) => options.onSuccess());
    const view = show(partialBatch());
    await userEvent.click(screen.getByRole("radio", { name: /Corridos/ }));
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));
    await userEvent.click(screen.getByRole("button", { name: "1 file still needs your help" }));
    expect(currentStep()).toBe("Check");

    view.update(
      makeBatch({
        status: "completed",
        total_files: 2,
        imported_files: 2,
        files: [addedFile("a", "t1"), addedFile("b", "t2")],
      })
    );
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(currentStep()).toBe("Done");
    expect(screen.getByRole("radio", { name: /Corridos/ })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("button", { name: "Add to Corridos" }));
    expect(spies.addMutate).toHaveBeenLastCalledWith({ playlistId: "pl-1", trackIds: ["t2"] }, expect.anything());
  });

  it("leaves an upload that waits for Add in the dock when it is closed", async () => {
    const view = show(reviewBatch());

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);

    expect(view.onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-1");
  });

  it("leaves a finished upload with files still waiting in the dock when it is closed", async () => {
    const view = show(partialBatch());

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);

    expect(view.onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-1");
  });

  it("minimizes a batch into the dock from the header button", async () => {
    const view = show(
      makeBatch({ status: "processing", total_files: 1, files: [{ ...readyFile("a"), status: "importing" }] })
    );

    await userEvent.click(screen.getByRole("button", { name: "Minimize" }));

    expect(view.onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-1");
  });

  it("offers no minimize before a batch exists", () => {
    render(<DropImportModal open onOpenChange={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Minimize" })).not.toBeInTheDocument();
  });

  it("forgets the minimized batch when a finished batch is closed", async () => {
    window.localStorage.setItem(MINIMIZED_BATCH_STORAGE_KEY, "user-a/batch-1");
    const view = show(makeBatch({ total_files: 1, imported_files: 1, files: [addedFile("a", "t1")] }));

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);

    expect(view.onOpenChange).toHaveBeenCalledWith(false);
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

  it("closes a finished batch like Close does when its added files stop before any of them arrived", async () => {
    window.localStorage.setItem(MINIMIZED_BATCH_STORAGE_KEY, "user-a/batch-older");
    spies.isUploading = true;
    spies.cancel.mockReturnValueOnce(false);
    const view = show(makeBatch({ total_files: 1, imported_files: 1, files: [addedFile("a", "t1")] }));

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Stop upload" }));

    expect(view.onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-older");
  });

  it("puts a finished batch in the dock when a part of the files added to it had already arrived", async () => {
    window.localStorage.setItem(MINIMIZED_BATCH_STORAGE_KEY, "user-a/batch-older");
    spies.isUploading = true;
    spies.cancel.mockReturnValueOnce(true);
    const view = show(makeBatch({ total_files: 1, imported_files: 1, files: [addedFile("a", "t1")] }));

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Stop upload" }));

    expect(view.onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-1");
  });

  it("puts the batch in the dock when files added to it stop uploading, so what arrived stays in reach", async () => {
    window.localStorage.setItem(MINIMIZED_BATCH_STORAGE_KEY, "user-a/batch-older");
    spies.isUploading = true;
    const view = show(reviewBatch());

    await userEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Stop upload" }));

    expect(spies.cancel).toHaveBeenCalledTimes(1);
    expect(view.onOpenChange).toHaveBeenCalledWith(false);
    expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe("user-a/batch-1");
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
