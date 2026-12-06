import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { DropImportUploadProgress, DropImportUploadResult } from "@hooks/api";

import { UploadPanel } from "../components/UploadPanel";
import type { DropImportUploader } from "../types";

function okResult(): DropImportUploadResult {
  return { ok: true, batchId: "batch-1", totalFiles: 1, rejected: [] };
}

function uploader(overrides: Partial<DropImportUploader> = {}): DropImportUploader {
  return { upload: vi.fn(), isUploading: false, progress: null, ...overrides };
}

const MB = 1024 * 1024;

function progress(sentMb: number, totalMb: number): DropImportUploadProgress {
  return { sentBytes: sentMb * MB, totalBytes: totalMb * MB };
}

describe("UploadPanel", () => {
  it("renders the dropzone with the accepted extensions on the file input", () => {
    const { container } = render(<UploadPanel uploader={uploader()} onResult={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Upload audio files" })).toBeInTheDocument();
    const input = container.querySelector("input[type=file]");
    expect(input).toHaveAttribute("accept", ".mp3,.flac,.m4a,.ogg,.wav,.opus,.aac,.wma,.zip");
    expect(input).toHaveAttribute("multiple");
  });

  it("uploads the selected files and reports the result to the caller", async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    const upload = vi.fn().mockResolvedValue(okResult());
    const { container } = render(<UploadPanel uploader={uploader({ upload })} onResult={onResult} />);

    const input = container.querySelector("input[type=file]");
    if (!(input instanceof HTMLInputElement)) throw new Error("file input not found");
    const file = new File(["audio"], "song.mp3", { type: "audio/mpeg" });
    await user.upload(input, file);

    await waitFor(() => expect(onResult).toHaveBeenCalledWith(okResult()));
    expect(upload).toHaveBeenCalledTimes(1);
    expect(upload.mock.calls[0][0].map((f: File) => f.name)).toEqual(["song.mp3"]);
  });

  it("says the upload is being prepared until the browser reports the first bytes", () => {
    render(<UploadPanel uploader={uploader({ isUploading: true })} onResult={vi.fn()} />);

    expect(screen.getByRole("status")).toHaveTextContent("Preparing the upload...");
    expect(screen.getByTestId("progress-bar")).toHaveAttribute("data-progress", "0");
  });

  it("shows the bytes sent so a large batch visibly moves before its first whole percent", () => {
    render(<UploadPanel uploader={uploader({ isUploading: true, progress: progress(6, 1300) })} onResult={vi.fn()} />);

    expect(screen.getByRole("status")).toHaveTextContent("Uploading 6.0 MB of 1.3 GB (0%)");
    expect(Number(screen.getByTestId("progress-bar").getAttribute("data-progress"))).toBeGreaterThan(0);
  });

  it("asks to keep the tab open while the upload runs and drops the notice once it ends", () => {
    const { rerender } = render(
      <UploadPanel uploader={uploader({ isUploading: true, progress: progress(400, 1000) })} onResult={vi.fn()} />
    );

    expect(screen.getByRole("status")).toHaveTextContent("Uploading 400.0 MB of 1000.0 MB (40%)");
    expect(screen.getByText(/Keep this tab open until the upload finishes/)).toBeInTheDocument();

    rerender(<UploadPanel uploader={uploader()} onResult={vi.fn()} />);
    expect(screen.queryByText(/Keep this tab open/)).not.toBeInTheDocument();
  });
});
