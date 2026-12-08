import { render, screen, within } from "@testing-library/react";
import { vi } from "vitest";

import type { DropImportUploadOutcome } from "@hooks/api";

import { makeFile, makeMatch } from "../../../__tests__/fixtures";
import type { DropImportBatchWithFiles, DropImportFile } from "../../../types";
import { ReviewStep } from "../ReviewStep";

export function renderReview(
  batch: DropImportBatchWithFiles,
  outcome: DropImportUploadOutcome = { ok: true, batchId: batch.id, totalFiles: batch.total_files, rejected: [] }
) {
  const handlers = { onRejected: vi.fn(), onAdd: vi.fn(), onForward: vi.fn(), onClose: vi.fn() };
  const upload = vi.fn(async (_files: File[], _batchId?: string | null) => outcome);
  const element = (shown: DropImportBatchWithFiles) => (
    <ReviewStep batch={shown} rejected={[]} uploader={{ upload, isUploading: false, progress: null }} {...handlers} />
  );
  const view = render(element(batch));
  return { ...handlers, upload, show: (next: DropImportBatchWithFiles) => view.rerender(element(next)) };
}

export function row(name: RegExp): HTMLElement {
  return within(screen.getByRole("listbox", { name: "Files" })).getByRole("option", { name });
}

export function rowNames(): string[] {
  const list = screen.queryByRole("listbox", { name: "Files" });
  return list === null
    ? []
    : within(list)
        .queryAllByRole("option")
        .map((option) => option.textContent ?? "");
}

export function moreFilesInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>('input[type="file"][multiple]');
  if (input === null) throw new Error("the footer has no file input");
  return input;
}

export function unknownFile(overrides: Partial<DropImportFile> = {}): DropImportFile {
  return makeFile({ id: "u", original_name: "track07.mp3", status: "pending_match", ...overrides });
}

export function taggedFile(overrides: Partial<DropImportFile> = {}): DropImportFile {
  return makeFile({
    id: "t",
    original_name: "Eminem - Stan.mp3",
    status: "pending_match",
    tag_title: "Stan",
    tag_artist: "Eminem",
    ...overrides,
  });
}

export function readyFile(overrides: Partial<DropImportFile> = {}): DropImportFile {
  return makeFile({
    id: "r",
    original_name: "airbag.mp3",
    status: "ready",
    match: makeMatch(),
    identified_external_id: "cat:1",
    identified_by: "both",
    destination: { libraryLabel: "Music", relativePath: "Radiohead/OK Computer/01 Airbag.mp3" },
    ...overrides,
  });
}
