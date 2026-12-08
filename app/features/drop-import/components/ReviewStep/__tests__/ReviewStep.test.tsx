import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@hooks/api", async () => (await import("./apiHooks")).apiHooks);
vi.mock("@modules/providers/AuthProvider", async () => (await import("./apiHooks")).authProvider);

import { makeBatch, makeFile, makeMatch, makeOwnTags } from "../../../__tests__/fixtures";
import { queries, resetApiHooks, session, steps } from "./apiHooks";
import { moreFilesInput, readyFile, renderReview, row, rowNames, taggedFile, unknownFile } from "./harness";

function reviewBatch() {
  return makeBatch({
    status: "review",
    total_files: 3,
    pending_files: 2,
    ready_files: 1,
    files: [unknownFile(), taggedFile(), readyFile()],
  });
}

function albumBatch() {
  return makeBatch({
    status: "review",
    total_files: 2,
    ready_files: 2,
    files: [
      readyFile({ id: "a1", original_name: "01.mp3", group_album_id: "alb-1" }),
      readyFile({
        id: "a2",
        original_name: "02.mp3",
        group_album_id: "alb-1",
        identified_external_id: "cat:2",
        match: makeMatch({ externalId: "cat:2", title: "Paranoid Android", trackNumber: 2 }),
      }),
    ],
  });
}

function tab(name: RegExp): HTMLElement {
  return screen.getByRole("tab", { name });
}

describe("ReviewStep list", () => {
  beforeEach(resetApiHooks);

  it("opens on the files that need help, counted per tab, with the first one selected", () => {
    renderReview(reviewBatch());

    expect(tab(/Need your help/)).toHaveAttribute("aria-selected", "true");
    expect(tab(/Need your help/)).toHaveTextContent("2");
    expect(tab(/Identified/)).toHaveTextContent("1");
    expect(rowNames()).toHaveLength(2);
    expect(row(/track07\.mp3/)).toHaveAttribute("aria-selected", "true");
    expect(row(/Stan/)).toHaveAttribute("aria-selected", "false");
    expect(within(row(/track07\.mp3/)).getByText("Unknown song")).toBeInTheDocument();
  });

  it("shows what was identified on the other tab", async () => {
    const user = userEvent.setup();
    renderReview(reviewBatch());

    await user.click(tab(/Identified/));

    expect(rowNames()).toHaveLength(1);
    expect(within(row(/Airbag/)).getByText("Tags and sound agree")).toBeInTheDocument();
    expect(screen.getByText("Matched to")).toBeInTheDocument();
  });

  it("stays on the identified tab without checkboxes or Add while the files are read", () => {
    renderReview(
      makeBatch({
        status: "processing",
        total_files: 2,
        pending_files: 1,
        files: [unknownFile(), makeFile({ id: "w", original_name: "next.flac", status: "received" })],
      })
    );

    expect(tab(/Identified/)).toHaveAttribute("aria-selected", "true");
    expect(within(row(/next\.flac/)).getByText("Waiting")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Add \d+ song/ })).not.toBeInTheDocument();
    expect(screen.getByText(/It keeps going and lets you know when it ends/)).toBeInTheDocument();
    expect(screen.getByText(/We are reading the tags of each file/)).toBeInTheDocument();
  });

  it("says the songs are being added once Add was pressed", () => {
    renderReview(
      makeBatch({
        status: "processing",
        total_files: 2,
        pending_files: 1,
        files: [unknownFile(), readyFile({ status: "confirmed" })],
      })
    );

    expect(screen.getByText("Adding your songs. What still needs you stays here.")).toBeInTheDocument();
    expect(within(row(/Airbag/)).getByText("Adding")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("narrows the list by what is typed and says when nothing matches", async () => {
    const user = userEvent.setup();
    renderReview(reviewBatch());
    const search = screen.getByRole("searchbox", { name: "Search by file, title, artist or album" });

    await user.type(search, "eminem");
    expect(rowNames()).toHaveLength(1);
    expect(row(/Stan/)).toBeInTheDocument();

    await user.type(search, "zzz");
    expect(rowNames()).toHaveLength(0);
    expect(screen.getByText("No file matches.")).toBeInTheDocument();
  });

  it("says no file needs help when the tab is empty", async () => {
    const user = userEvent.setup();
    renderReview(makeBatch({ status: "review", total_files: 1, ready_files: 1, files: [readyFile()] }));

    await user.click(tab(/Need your help/));

    expect(screen.getByText("No file needs your help.")).toBeInTheDocument();
  });

  it("keeps only the rows of the reason picked", async () => {
    const user = userEvent.setup();
    renderReview(
      makeBatch({
        status: "review",
        total_files: 2,
        pending_files: 2,
        files: [
          unknownFile(),
          makeFile({
            id: "c",
            original_name: "copy.mp3",
            status: "awaiting_choice",
            match: makeMatch(),
            collision: {
              libraryPathId: "lp-1",
              relativePath: "Radiohead/OK Computer/01 Airbag.mp3",
              album: "OK Computer",
              existing: null,
              candidate: null,
            },
          }),
        ],
      })
    );

    await user.click(screen.getByRole("button", { name: /Filter and sort/ }));
    await user.click(await screen.findByRole("menuitemradio", { name: /Copy to choose/ }));

    await waitFor(() => expect(rowNames()).toHaveLength(1));
    expect(row(/copy\.mp3/)).toBeInTheDocument();
  });

  it("moves the selection with the arrow keys", () => {
    renderReview(reviewBatch());

    fireEvent.keyDown(row(/track07\.mp3/), { key: "ArrowDown" });

    expect(row(/Stan/)).toHaveAttribute("aria-selected", "true");
    expect(row(/Stan/)).toHaveFocus();
    expect(row(/track07\.mp3/)).toHaveAttribute("aria-selected", "false");

    fireEvent.keyDown(row(/Stan/), { key: "ArrowUp" });

    expect(row(/track07\.mp3/)).toHaveAttribute("aria-selected", "true");
  });

  it("selects a row with Enter only when the row itself has the focus", async () => {
    const user = userEvent.setup();
    renderReview(reviewBatch());

    fireEvent.keyDown(within(row(/Stan/)).getByRole("checkbox"), { key: "Enter" });
    expect(row(/Stan/)).toHaveAttribute("aria-selected", "false");

    row(/Stan/).focus();
    await user.keyboard("{Enter}");
    expect(row(/Stan/)).toHaveAttribute("aria-selected", "true");
  });

  it("draws one row for the copies of a song uploaded twice", () => {
    const copy = (id: string, name: string, durationMs: number) =>
      taggedFile({
        id,
        original_name: name,
        duration_ms: durationMs,
        match: makeMatch({ externalId: "cat:9", title: "Stan", artist: "Eminem" }),
        identified_external_id: "cat:9",
        twin_of: id === "x" ? "y" : "x",
      });
    renderReview(
      makeBatch({
        status: "review",
        total_files: 2,
        pending_files: 2,
        files: [copy("x", "stan.mp3", 404_000), copy("y", "stan-live.mp3", 380_000)],
      })
    );

    expect(rowNames()).toHaveLength(1);
    expect(within(row(/Stan/)).getByText("Eminem · 2 files")).toBeInTheDocument();
    expect(within(row(/Stan/)).getByText("Uploaded twice")).toBeInTheDocument();
    expect(tab(/Need your help/)).toHaveTextContent("1");
  });

  it("groups the files of one album into one row for a trusted member", async () => {
    const user = userEvent.setup();
    queries.albumGroup = {
      data: {
        album: { id: "alb-1", name: "OK Computer", artist: "Radiohead", year: "1997", trackCount: 12, image: null },
        tracks: Array.from({ length: 12 }, (_, index) => ({
          id: `cat:${index + 1}`,
          number: index + 1,
          disc: 1,
          title: `Song ${index + 1}`,
          durationSeconds: 284,
        })),
        editions: [],
      },
      isError: false,
    };
    renderReview(albumBatch());

    expect(rowNames()).toHaveLength(1);
    expect(within(row(/OK Computer/)).getByText("Radiohead · 2 of 12 songs")).toBeInTheDocument();
    expect(within(row(/OK Computer/)).getByText("Album")).toBeInTheDocument();
    expect(within(row(/OK Computer/)).queryByRole("checkbox")).not.toBeInTheDocument();

    await user.click(row(/OK Computer/));

    expect(screen.getByText("2 of 12 songs have a file")).toBeInTheDocument();
  });

  it("counts the songs of an album row before the album has loaded", () => {
    renderReview(albumBatch());

    expect(within(row(/OK Computer/)).getByText("Radiohead · 2 songs")).toBeInTheDocument();
  });

  it("shows a member every file on its own", () => {
    session.role = "member";
    renderReview(albumBatch());

    expect(rowNames()).toHaveLength(2);
    expect(row(/Airbag/)).toBeInTheDocument();
    expect(row(/Paranoid Android/)).toBeInTheDocument();
  });
});

describe("ReviewStep footer", () => {
  beforeEach(resetApiHooks);

  it("adds the ready songs and tells the modal when Add is pressed", async () => {
    const user = userEvent.setup();
    const view = renderReview(reviewBatch());

    await user.click(screen.getByRole("button", { name: "Add 1 song" }));

    expect(view.onAdd).toHaveBeenCalledTimes(1);
    expect(steps.confirm).toHaveBeenCalledWith({ batchId: "batch-1" });
    expect(view.onForward).not.toHaveBeenCalled();
  });

  it("refuses Add while nothing is ready", () => {
    renderReview(makeBatch({ status: "review", total_files: 1, pending_files: 1, files: [unknownFile()] }));

    expect(screen.getByRole("button", { name: "Add 0 songs" })).toBeDisabled();
  });

  it("refuses Add while a step is still being sent", () => {
    session.pending = true;
    renderReview(reviewBatch());

    expect(screen.getByRole("button", { name: "Add 1 song" })).toBeDisabled();
  });

  it("offers Undo only when the upload has a step to undo", async () => {
    const user = userEvent.setup();
    const view = renderReview(reviewBatch());

    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();

    view.show({ ...reviewBatch(), can_undo: true });
    await user.click(screen.getByRole("button", { name: "Undo" }));

    expect(steps.undo).toHaveBeenCalledWith({ batchId: "batch-1" }, expect.anything());
    expect(screen.getByText("Undone")).toBeInTheDocument();
  });

  it("continues to the result instead of adding when the upload is already finished", async () => {
    const user = userEvent.setup();
    const view = renderReview(
      makeBatch({
        status: "partial",
        total_files: 2,
        imported_files: 1,
        pending_files: 1,
        files: [unknownFile(), readyFile({ status: "imported" })],
      })
    );

    expect(screen.queryByRole("button", { name: /^Add \d+ song/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(view.onForward).toHaveBeenCalledTimes(1);
    expect(steps.confirm).not.toHaveBeenCalled();
  });

  it("closes from the footer", async () => {
    const user = userEvent.setup();
    const view = renderReview(reviewBatch());

    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(view.onClose).toHaveBeenCalledTimes(1);
  });

  it("sends more files to the same upload and reports how many were added", async () => {
    const rejected = [{ name: "notes.txt", reason: "unsupportedType" as const }];
    const view = renderReview(reviewBatch(), { ok: true, batchId: "batch-1", totalFiles: 5, rejected });
    const files = [new File(["a"], "a.mp3"), new File(["b"], "b.mp3")];

    fireEvent.change(moreFilesInput(), { target: { files } });

    expect(await screen.findByText("2 files added to this upload")).toBeInTheDocument();
    expect(view.upload).toHaveBeenCalledWith(files, "batch-1");
    expect(view.onRejected).toHaveBeenCalledWith(rejected);
  });

  it("reports the refused files and no count when the extra upload fails", async () => {
    const view = renderReview(reviewBatch(), { ok: false, code: "batchNotFound", rejected: [] });

    fireEvent.change(moreFilesInput(), { target: { files: [new File(["a"], "a.mp3")] } });

    await waitFor(() => expect(view.onRejected).toHaveBeenCalledWith([]));
    expect(screen.queryByText(/added to this upload/)).not.toBeInTheDocument();
  });

  it("sends nothing when the file dialog is closed without a file", () => {
    const view = renderReview(reviewBatch());

    fireEvent.change(moreFilesInput(), { target: { files: [] } });

    expect(view.upload).not.toHaveBeenCalled();
  });
});

describe("ReviewStep selection of several files", () => {
  beforeEach(resetApiHooks);

  async function checkBoth(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole("checkbox", { name: "Select track07.mp3" }));
    await user.click(screen.getByRole("checkbox", { name: "Select Eminem - Stan.mp3" }));
  }

  it("replaces the footer and the detail with the selection", async () => {
    const user = userEvent.setup();
    renderReview(reviewBatch());

    await checkBoth(user);

    expect(screen.getByText("2 selected")).toBeInTheDocument();
    expect(screen.getByText("2 files selected")).toBeInTheDocument();
    expect(screen.getByText(/After keeping them you can set the artist/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
    expect(row(/track07\.mp3/)).toHaveAttribute("aria-selected", "false");
  });

  it("does not select the row when its checkbox is ticked", async () => {
    const user = userEvent.setup();
    renderReview(reviewBatch());

    await user.click(screen.getByRole("checkbox", { name: "Select Eminem - Stan.mp3" }));

    expect(row(/Stan/)).toHaveAttribute("aria-selected", "false");
    expect(screen.getByText("1 selected")).toBeInTheDocument();
  });

  it("leaves every selected file out in one step and drops the selection", async () => {
    const user = userEvent.setup();
    renderReview(reviewBatch());

    await checkBoth(user);
    await user.click(screen.getByRole("button", { name: "Leave out" }));

    expect(steps.discardMany).toHaveBeenCalledWith({ batchId: "batch-1", fileIds: ["u", "t"] }, expect.anything());
    expect(steps.discard).not.toHaveBeenCalled();
    expect(screen.queryByText("2 selected")).not.toBeInTheDocument();
    expect(screen.getByText("Left out 2 files")).toBeInTheDocument();
  });

  it("clears the selection without touching the files", async () => {
    const user = userEvent.setup();
    renderReview(reviewBatch());

    await checkBoth(user);
    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(screen.queryByText("2 selected")).not.toBeInTheDocument();
    expect(steps.discardMany).not.toHaveBeenCalled();
    expect(screen.getByRole("checkbox", { name: "Select track07.mp3" })).not.toBeChecked();
  });

  it("keeps a member from saving files with their own tags", async () => {
    const user = userEvent.setup();
    session.role = "member";
    renderReview(reviewBatch());

    await checkBoth(user);

    expect(screen.queryByRole("button", { name: "Keep as they are" })).not.toBeInTheDocument();
    expect(screen.queryByText(/After keeping them you can set the artist/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Leave out" })).toBeInTheDocument();
  });

  it("keeps the selected files as they are and opens their shared tags", async () => {
    const user = userEvent.setup();
    const view = renderReview(reviewBatch());
    const kept = (title: string) => makeOwnTags({ title, artist: "Eminem" });

    await checkBoth(user);
    await user.click(screen.getByRole("button", { name: "Keep as they are" }));

    expect(steps.keepOwn).toHaveBeenCalledWith({ batchId: "batch-1", fileIds: ["u", "t"] }, expect.anything());

    view.show(
      makeBatch({
        status: "review",
        total_files: 3,
        ready_files: 3,
        files: [
          unknownFile({ status: "ready", own_tags: kept("track07"), identified_by: "own" }),
          taggedFile({ status: "ready", own_tags: kept("Stan"), identified_by: "own" }),
          readyFile(),
        ],
      })
    );

    expect(screen.getByText("2 files kept as they are")).toBeInTheDocument();
    expect(tab(/Identified/)).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("textbox", { name: "Artist" })).toHaveValue("Eminem");

    const album = screen.getByRole("textbox", { name: "Album" });
    await user.type(album, "Curtain Call");
    await user.tab();

    expect(steps.saveOwn).toHaveBeenLastCalledWith(
      {
        batchId: "batch-1",
        files: [
          { fileId: "u", tags: { ...kept("track07"), album: "Curtain Call" } },
          { fileId: "t", tags: { ...kept("Stan"), album: "Curtain Call" } },
        ],
      },
      expect.anything()
    );
    expect(screen.getByText("Saved the tags of 2 files")).toBeInTheDocument();
  });

  it("numbers the kept files in the order they are listed", async () => {
    const user = userEvent.setup();
    const view = renderReview(reviewBatch());
    const kept = (title: string) => makeOwnTags({ title, artist: "Eminem" });
    const keptBatch = makeBatch({
      status: "review",
      total_files: 2,
      ready_files: 2,
      files: [
        unknownFile({ status: "ready", own_tags: kept("track07"), identified_by: "own" }),
        taggedFile({ status: "ready", own_tags: kept("Stan"), identified_by: "own" }),
      ],
    });

    await checkBoth(user);
    await user.click(screen.getByRole("button", { name: "Keep as they are" }));
    view.show(keptBatch);
    await user.click(screen.getByRole("button", { name: "Number them 1 to 2" }));

    expect(steps.saveOwn).toHaveBeenLastCalledWith(
      {
        batchId: "batch-1",
        files: [
          { fileId: "u", tags: { ...kept("track07"), trackNumber: 1 } },
          { fileId: "t", tags: { ...kept("Stan"), trackNumber: 2 } },
        ],
      },
      expect.anything()
    );
    expect(screen.getByText("Numbered")).toBeInTheDocument();
  });

  it("saves the title of one kept file when its field is left", async () => {
    const user = userEvent.setup();
    const view = renderReview(reviewBatch());
    const kept = (title: string) => makeOwnTags({ title, artist: "Eminem" });

    await checkBoth(user);
    await user.click(screen.getByRole("button", { name: "Keep as they are" }));
    view.show(
      makeBatch({
        status: "review",
        total_files: 2,
        ready_files: 2,
        files: [
          unknownFile({ status: "ready", own_tags: kept("track07"), identified_by: "own" }),
          taggedFile({ status: "ready", own_tags: kept("Stan"), identified_by: "own" }),
        ],
      })
    );
    const title = screen.getByRole("textbox", { name: "Title of track07.mp3" });
    await user.clear(title);
    await user.type(title, "Lose Yourself");
    await user.tab();

    expect(steps.saveOwn).toHaveBeenCalledTimes(1);
    expect(steps.saveOwn).toHaveBeenCalledWith(
      { batchId: "batch-1", files: [{ fileId: "u", tags: kept("Lose Yourself") }] },
      expect.anything()
    );
  });
});
