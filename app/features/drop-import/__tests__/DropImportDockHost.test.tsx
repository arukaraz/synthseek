import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  dismissDockJob,
  dropImportDockJobId,
  getDockJob,
  hasDockJob,
  requestDockJobOpen,
  resetDockStore,
} from "@hooks/api/subscriptions/shared/progressDock";

import type { DropImportBatchWithFiles } from "../types";

const spies = vi.hoisted(() => ({
  batch: { data: undefined as DropImportBatchWithFiles | undefined, error: null as unknown },
  modal: vi.fn(),
  userId: "user-a",
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ currentUser: { id: spies.userId } }),
}));

vi.mock("@hooks/api", () => ({
  useDropImportBatch: (batchId: string | null) => (batchId === null ? { data: undefined, error: null } : spies.batch),
}));

vi.mock("../DropImportModal", () => ({
  DropImportModal: (props: { open: boolean; initialBatchId: string | null }) => {
    spies.modal(props);
    return props.open ? <div role="dialog">batch {props.initialBatchId}</div> : null;
  },
}));

import { MINIMIZED_BATCH_STORAGE_KEY } from "../constants";
import { DropImportDockHost } from "../DropImportDockHost";
import { makeBatch, makeFile } from "./fixtures";

const JOB_ID = dropImportDockJobId("batch-1");

function minimize(batchId: string): void {
  window.localStorage.setItem(MINIMIZED_BATCH_STORAGE_KEY, `user-a/${batchId}`);
}

describe("DropImportDockHost", () => {
  beforeEach(() => {
    resetDockStore();
    window.localStorage.clear();
    spies.modal.mockClear();
    spies.userId = "user-a";
    spies.batch.error = null;
    spies.batch.data = makeBatch({
      status: "processing",
      total_files: 2,
      files: [makeFile({ id: "a", status: "imported" }), makeFile({ id: "b", status: "importing" })],
    });
  });

  it("puts nothing on the dock when no batch was minimized", () => {
    render(<DropImportDockHost />);

    expect(hasDockJob(JOB_ID)).toBe(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("brings a minimized batch back onto the dock after a reload", () => {
    minimize("batch-1");
    render(<DropImportDockHost />);

    expect(getDockJob(JOB_ID)?.items.map((item) => item.state)).toEqual(["done", "importing"]);
  });

  it("leaves a batch another account minimized in this browser off the dock", () => {
    minimize("batch-1");
    spies.userId = "user-b";
    render(<DropImportDockHost />);

    expect(hasDockJob(JOB_ID)).toBe(false);
    expect(spies.modal).toHaveBeenLastCalledWith(expect.objectContaining({ initialBatchId: null }));
  });

  it("opens the batch from the dock and takes its card away while the modal shows it", async () => {
    minimize("batch-1");
    render(<DropImportDockHost />);

    act(() => requestDockJobOpen(JOB_ID));

    expect(await screen.findByRole("dialog")).toHaveTextContent("batch batch-1");
    expect(hasDockJob(JOB_ID)).toBe(false);
  });

  it("keeps the modal open when the batch it shows is forgotten, so Import more starts a new upload there", async () => {
    minimize("batch-1");
    render(<DropImportDockHost />);
    act(() => requestDockJobOpen(JOB_ID));
    await screen.findByRole("dialog");

    act(() => {
      window.localStorage.setItem(MINIMIZED_BATCH_STORAGE_KEY, "");
      window.dispatchEvent(new StorageEvent("storage"));
    });

    expect(screen.getByRole("dialog")).toHaveTextContent("batch");
    expect(spies.modal).toHaveBeenLastCalledWith(expect.objectContaining({ open: true, initialBatchId: null }));
  });

  it("ignores a request to open another dock job", () => {
    minimize("batch-1");
    render(<DropImportDockHost />);

    act(() => requestDockJobOpen("playlist-sync"));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("forgets the batch once its card is dismissed", async () => {
    minimize("batch-1");
    spies.batch.data = makeBatch({ status: "completed", total_files: 1, files: [makeFile({ status: "imported" })] });
    render(<DropImportDockHost />);

    act(() => dismissDockJob(JOB_ID));

    await waitFor(() => expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe(""));
  });

  it("forgets a batch the server no longer has", async () => {
    minimize("batch-1");
    spies.batch.data = undefined;
    spies.batch.error = { data: { appCode: "DROP_IMPORT_BATCH_NOT_FOUND" } };
    render(<DropImportDockHost />);

    await waitFor(() => expect(window.localStorage.getItem(MINIMIZED_BATCH_STORAGE_KEY)).toBe(""));
    expect(hasDockJob(JOB_ID)).toBe(false);
  });
});
