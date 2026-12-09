import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@hooks/api", async () => (await import("./apiHooks")).apiHooks);
vi.mock("@modules/providers/AuthProvider", async () => (await import("./apiHooks")).authProvider);

import { makeBatch, makeFacts, makeFile, makeMatch, makeOwnTags, makeQuality } from "../../../__tests__/fixtures";
import type { DropImportFile } from "../../../types";
import { queries, resetApiHooks, session, steps } from "./apiHooks";
import { readyFile, renderReview, row, taggedFile, unknownFile } from "./harness";

function reviewOf(...files: DropImportFile[]) {
  return makeBatch({ status: "review", total_files: files.length, files });
}

function candidate(trackId: string, title: string, fit: "same" | "different_length" | "different_version" | null) {
  return {
    trackId,
    title,
    artist: "Eminem",
    albumName: "The Marshall Mathers LP",
    image: null,
    durationSeconds: 404,
    hasPreview: false,
    fit,
  };
}

function found(candidates: ReturnType<typeof candidate>[], held: ReturnType<typeof candidate> | null = null) {
  queries.candidates = { data: { candidates, fromLink: false, held }, isLoading: false, isError: false };
}

function songLine(title: string) {
  const line = screen.getByText(title).closest("li");
  if (line === null) throw new Error(`no song line for ${title}`);
  return within(line);
}

function conflictFile(kind: "audio" | "tags") {
  return makeFile({
    id: "k",
    original_name: "Alex Rivera - Dime La Razon.mp3",
    status: "pending_match",
    tag_title: "Dime La Razon",
    tag_artist: "Alex Rivera",
    identity_conflict: {
      kind,
      matched: { externalId: "cat:9", artist: "Alex Rivera", title: "Dime La Razon" },
      observed: { artist: "Conjunto Primavera", title: "Te Llore" },
    },
  });
}

function twin(id: string, name: string, twinOf: string, durationMs: number) {
  return taggedFile({
    id,
    original_name: name,
    duration_ms: durationMs,
    facts: makeFacts({}, { sizeBytes: 8_000_000 }),
    match: makeMatch({ externalId: "cat:9", title: "Stan", artist: "Eminem" }),
    identified_external_id: "cat:9",
    twin_of: twinOf,
  });
}

function localFile(overrides: Partial<DropImportFile> = {}) {
  return makeFile({
    id: "l",
    original_name: "demo take.mp3",
    status: "ready",
    identified_by: "own",
    own_tags: makeOwnTags({ title: "Demo take", artist: "Me" }),
    starting_tags: makeOwnTags({ title: "demo take" }),
    destination: { libraryLabel: "Music", relativePath: "Me/Demo take.mp3" },
    ...overrides,
  });
}

function albumGroup(editions: number) {
  return {
    album: { id: "alb-1", name: "OK Computer", artist: "Radiohead", year: "1997", trackCount: 3, image: null },
    tracks: [
      { id: "cat:1", number: 1, disc: 1, title: "Airbag", durationSeconds: 284 },
      { id: "cat:2", number: 2, disc: 1, title: "Paranoid Android", durationSeconds: 387 },
      { id: "cat:3", number: 3, disc: 1, title: "Subterranean Homesick Alien", durationSeconds: 267 },
    ],
    editions: Array.from({ length: editions }, (_, index) => ({
      id: `alb-${index + 1}`,
      name: index === 0 ? "OK Computer" : "OK Computer (Deluxe)",
      artist: "Radiohead",
      year: "1997",
      trackCount: index === 0 ? 3 : 5,
      image: null,
      matched: 2,
      total: 2,
    })),
  };
}

function albumFiles(): DropImportFile[] {
  return [
    readyFile({ id: "a1", original_name: "01.mp3", duration_ms: 285_000, group_album_id: "alb-1" }),
    readyFile({
      id: "a2",
      original_name: "02.mp3",
      duration_ms: 300_000,
      group_album_id: "alb-1",
      identified_external_id: "cat:2",
      match: makeMatch({ externalId: "cat:2", title: "Paranoid Android", trackNumber: 2 }),
    }),
  ];
}

describe("a song nobody recognised", () => {
  beforeEach(resetApiHooks);

  it("searches by the file name when the file has no tags", () => {
    renderReview(reviewOf(unknownFile()));

    expect(screen.getByText("This file has no tags and its sound is not one we recognise.")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search for the song, or paste its link" })).toHaveValue("track07");
    expect(queries.candidateArgs).toHaveBeenLastCalledWith("u", "track07", true);
  });

  it("searches by the tags when the file has them", () => {
    renderReview(reviewOf(taggedFile()));

    expect(screen.getByText(/We looked for this song by its tags and by its sound/)).toBeInTheDocument();
    expect(queries.candidateArgs).toHaveBeenLastCalledWith("t", "Eminem Stan", true);
  });

  it("matches the file to the song picked and says so", async () => {
    const user = userEvent.setup();
    found([candidate("cat:5", "Stan (Album)", "same"), candidate("cat:6", "Stan (Live)", "different_version")]);
    renderReview(reviewOf(taggedFile()));

    expect(songLine("Stan (Live)").getAllByText("different version").length).toBeGreaterThan(0);
    expect(songLine("Stan (Album)").getAllByText("same song").length).toBeGreaterThan(0);
    await user.click(songLine("Stan (Live)").getByRole("button", { name: "This one" }));

    expect(steps.match).toHaveBeenCalledWith({ fileId: "t", externalId: "cat:6" }, expect.anything());
    expect(screen.getByText("Matched to Stan (Live)")).toBeInTheDocument();
  });

  it("says when the search found nothing, failed, or came from a link", () => {
    const view = renderReview(reviewOf(taggedFile()));
    expect(screen.getByText("No results.")).toBeInTheDocument();

    queries.candidates = { data: undefined, isLoading: false, isError: true };
    view.show(reviewOf(taggedFile({ tag_album: "x" })));
    expect(screen.getByText("The search did not work. Try again.")).toBeInTheDocument();

    queries.candidates = {
      data: { candidates: [candidate("cat:5", "Stan", null)], fromLink: true, held: null },
      isLoading: false,
      isError: false,
    };
    view.show(reviewOf(taggedFile({ tag_album: "y" })));
    expect(screen.getByText("From your link")).toBeInTheDocument();
  });

  it("saves the file with its own tags once it has a title and an artist", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(unknownFile()));
    const save = screen.getByRole("button", { name: "Save tags" });

    expect(save).toBeDisabled();
    expect(screen.getByText("It needs a title and an artist.")).toBeInTheDocument();

    await user.type(screen.getByRole("textbox", { name: "Title" }), "Lose Yourself");
    expect(save).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "Artist" }), "Eminem");
    await user.type(screen.getByRole("textbox", { name: "Year" }), "2002x");
    expect(screen.queryByText("It needs a title and an artist.")).not.toBeInTheDocument();
    await user.click(save);

    expect(steps.saveOwn).toHaveBeenCalledWith(
      {
        batchId: "batch-1",
        files: [{ fileId: "u", tags: makeOwnTags({ title: "Lose Yourself", artist: "Eminem", year: 2002 }) }],
      },
      expect.anything()
    );
    expect(screen.getByText("Saved the tags of track07.mp3")).toBeInTheDocument();
  });

  it("fills the tags from the file name without saving them", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(unknownFile({ original_name: "Eminem - Stan.mp3" })));

    await user.click(screen.getByRole("button", { name: "Fill from the file name" }));

    expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("Stan");
    expect(screen.getByRole("textbox", { name: "Artist" })).toHaveValue("Eminem");
    expect(screen.getByText("Filled from the file name")).toBeInTheDocument();
    expect(steps.saveOwn).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save tags" })).toBeEnabled();
  });

  it("uploads a cover for a file that is not saved yet without saving its tags", async () => {
    renderReview(reviewOf(unknownFile()));
    const image = new File(["img"], "cover.png", { type: "image/png" });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]:not([multiple])');

    if (input === null) throw new Error("the cover input is missing");
    fireEvent.change(input, { target: { files: [image] } });

    await waitFor(() => expect(screen.getByRole("combobox", { name: "Cover" })).toHaveValue("image"));
    expect(queries.coverUpload).toHaveBeenCalledWith("u", image);
    expect(steps.saveOwn).not.toHaveBeenCalled();
  });

  it("leaves the file out", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(unknownFile()));

    await user.click(screen.getByRole("button", { name: "Leave out" }));

    expect(steps.discard).toHaveBeenCalledWith({ fileId: "u" }, expect.anything());
    expect(screen.getByText("Left out track07.mp3")).toBeInTheDocument();
  });

  it("gives a member the finder and no way to save own tags", () => {
    session.role = "member";
    renderReview(reviewOf(unknownFile()));

    expect(
      screen.getByText("Not in the catalog? Only an admin or a trusted member can add a song with its own tags.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save tags" })).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Title" })).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search for the song, or paste its link" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Leave out" })).toBeInTheDocument();
  });

  it("reads a member's album misfit as an unknown song", () => {
    session.role = "member";
    renderReview(reviewOf(unknownFile({ group_album_id: "alb-1" })));

    expect(within(row(/track07\.mp3/)).getByText("Unknown song")).toBeInTheDocument();
  });
});

describe("a file that points to another song", () => {
  beforeEach(resetApiHooks);

  it("offers the song it was matched to and up to three that sound like it", async () => {
    const user = userEvent.setup();
    found(
      [
        candidate("cat:9", "Dime La Razon", null),
        candidate("cat:10", "Te Llore", null),
        candidate("cat:11", "Te Llore (En Vivo)", null),
        candidate("cat:12", "Te Llore (Remix)", null),
        candidate("cat:13", "Te Llore (Demo)", null),
      ],
      candidate("cat:9", "Dime La Razon (held)", null)
    );
    renderReview(reviewOf(conflictFile("audio")));

    expect(
      screen.getByText("It sounds like Conjunto Primavera - Te Llore, not Alex Rivera - Dime La Razon")
    ).toBeInTheDocument();
    expect(queries.candidateArgs).toHaveBeenCalledWith("k", "Conjunto Primavera Te Llore", true);
    expect(songLine("Dime La Razon (held)").getAllByText("Its tags").length).toBeGreaterThan(0);
    expect(songLine("Te Llore (Remix)").getAllByText("Its sound").length).toBeGreaterThan(0);
    expect(screen.queryByText("Te Llore (Demo)")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "This one" })).toHaveLength(4);

    await user.click(songLine("Te Llore").getByRole("button", { name: "This one" }));

    expect(steps.match).toHaveBeenCalledWith({ fileId: "k", externalId: "cat:10" }, expect.anything());
  });

  it("swaps the labels when the tags are the odd ones", () => {
    found([candidate("cat:10", "Te Llore", null)], candidate("cat:9", "Dime La Razon (held)", null));
    renderReview(reviewOf(conflictFile("tags")));

    expect(
      screen.getByText("Its tags say Conjunto Primavera - Te Llore, but it matched Alex Rivera - Dime La Razon")
    ).toBeInTheDocument();
    expect(songLine("Dime La Razon (held)").getAllByText("Its sound").length).toBeGreaterThan(0);
  });

  it("opens the finder and closes it back to the comparison", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(conflictFile("audio")));

    await user.click(screen.getByRole("button", { name: "Find it" }));

    expect(screen.getByRole("searchbox", { name: "Search for the song, or paste its link" })).toHaveValue(
      "Alex Rivera Dime La Razon"
    );
    expect(screen.queryByText(/It sounds like/)).not.toBeInTheDocument();

    const closes = screen.getAllByRole("button", { name: "Close" });
    await user.click(closes[0] ?? closes[1]);

    expect(screen.getByText(/It sounds like/)).toBeInTheDocument();
  });
});

describe("a file whose length does not fit", () => {
  beforeEach(resetApiHooks);

  it("states both lengths and searches for the song it found", () => {
    renderReview(
      reviewOf(
        taggedFile({
          id: "g",
          duration_ms: 200_000,
          match: makeMatch(),
          identity_conflict: {
            kind: "length",
            matched: { externalId: "cat:1", artist: "Radiohead", title: "Airbag" },
            observed: { artist: null, title: null },
          },
        })
      )
    );

    expect(within(row(/Stan/)).getByText("Length doesn't fit")).toBeInTheDocument();
    expect(
      screen.getByText(
        "We found Airbag by Radiohead, but your file lasts 3:20 and that song lasts 4:44. It is probably another version."
      )
    ).toBeInTheDocument();
    expect(queries.candidateArgs).toHaveBeenLastCalledWith("g", "Radiohead Airbag", true);
  });
});

describe("a song uploaded twice", () => {
  beforeEach(resetApiHooks);

  it("compares the two files and adds the one chosen", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(twin("x", "stan.mp3", "y", 404_000), twin("y", "stan-live.mp3", "x", 380_000)));

    expect(screen.getByText("Both files are")).toBeInTheDocument();
    expect(screen.getByText("First file · stan.mp3")).toBeInTheDocument();
    expect(screen.getByText("Second file · stan-live.mp3")).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "Length" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "This one, stan-live.mp3" }));

    expect(steps.twinKeep).toHaveBeenCalledWith({ fileId: "y" }, expect.anything());
    expect(screen.getByText("Adding stan-live.mp3")).toBeInTheDocument();
  });

  it("leaves both out through one of them", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(twin("x", "stan.mp3", "y", 404_000), twin("y", "stan-live.mp3", "x", 380_000)));

    await user.click(screen.getByRole("button", { name: "Leave both out" }));

    expect(steps.discard).toHaveBeenCalledTimes(1);
    expect(steps.discard).toHaveBeenCalledWith({ fileId: "x" }, expect.anything());
  });

  it("numbers the files and drops the comparison when there are more than two", () => {
    renderReview(
      reviewOf(
        twin("x", "stan.mp3", "y", 404_000),
        twin("y", "stan-live.mp3", "z", 380_000),
        twin("z", "stan-edit.mp3", "x", 300_000)
      )
    );

    expect(screen.getByText("These files are")).toBeInTheDocument();
    expect(screen.getByText("File 3 · stan-edit.mp3")).toBeInTheDocument();
    expect(screen.queryByRole("rowheader", { name: "Length" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Leave them all out" })).toBeInTheDocument();
  });
});

describe("a copy to choose", () => {
  beforeEach(resetApiHooks);

  function copyFile(candidateQuality: ReturnType<typeof makeQuality> | null) {
    return makeFile({
      id: "c",
      original_name: "airbag.flac",
      status: "awaiting_choice",
      match: makeMatch(),
      collision: {
        libraryPathId: "lp-1",
        relativePath: "Radiohead/OK Computer/01 Airbag.mp3",
        album: "OK Computer",
        existing: makeQuality({ bitrateKbps: 192 }),
        candidate: candidateQuality,
      },
    });
  }

  it("keeps the old copy or uses the new one", async () => {
    const user = userEvent.setup();
    const flac = makeQuality({ format: "flac", lossless: true, bitrateKbps: 900, bitsPerSample: 16 });
    renderReview(reviewOf(copyFile(flac)));

    expect(screen.getByText("You already have this song. Which copy do you keep?")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Use new, FLAC 16/44.1" }));
    expect(steps.collision).toHaveBeenLastCalledWith({ fileId: "c", choice: "mine" }, expect.anything());
    expect(screen.getByText("It will replace the copy you had")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Keep old, MP3 192 kbps" }));
    expect(steps.collision).toHaveBeenLastCalledWith({ fileId: "c", choice: "existing" }, expect.anything());
    expect(screen.getByText("Kept the copy you had")).toBeInTheDocument();
  });

  it("says when the new file could not be read", () => {
    renderReview(reviewOf(copyFile(null)));

    expect(screen.getByText("You already have this song, and this file could not be read.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Use new, unknown" })).toBeInTheDocument();
  });
});

describe("a song ready to add", () => {
  beforeEach(resetApiHooks);

  it("shows the match, how it was found and where it goes", () => {
    renderReview(reviewOf(readyFile({ facts: makeFacts({ title: "airbag", hasCover: true }) })));

    expect(screen.getByText("Matched to")).toBeInTheDocument();
    expect(screen.getAllByText("Tags agree").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Sound agrees").length).toBeGreaterThan(0);
    expect(screen.getByText("Goes to Music / Radiohead / OK Computer / 01 Airbag.mp3")).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "Cover" })).toBeInTheDocument();
    expect(screen.getAllByText("The one in the file").length).toBeGreaterThan(0);
    expect(screen.queryByText("From the catalog")).not.toBeInTheDocument();
  });

  it("takes the cover from the catalog only for a file without a picture", () => {
    renderReview(reviewOf(readyFile({ facts: makeFacts() })));

    expect(screen.getByText("From the catalog")).toBeInTheDocument();
  });

  it("opens the finder from Not this song and closes it again", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(readyFile()));

    await user.click(screen.getByRole("button", { name: "Not this song" }));
    expect(screen.getByRole("searchbox", { name: "Search for the song, or paste its link" })).toBeInTheDocument();
    expect(screen.queryByText("Matched to")).not.toBeInTheDocument();

    const [close] = screen.getAllByRole("button", { name: "Close" });
    if (close === undefined) throw new Error("the finder has no Close");
    await user.click(close);
    expect(screen.getByText("Matched to")).toBeInTheDocument();
  });

  it("says a second copy was left out and swaps to it", async () => {
    const user = userEvent.setup();
    const leftOut = readyFile({ id: "o", original_name: "airbag-128.mp3", status: "discarded", twin_of: "r" });
    renderReview(reviewOf(readyFile({ facts: makeFacts(), twin_of: "o" }), leftOut));

    expect(screen.getByText("You uploaded this song twice")).toBeInTheDocument();
    expect(screen.getByText("airbag-128.mp3", { selector: "b" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Use the other one" }));

    expect(steps.twinSwap).toHaveBeenCalledWith({ fileId: "o" }, expect.anything());
    expect(screen.getByText("Using airbag-128.mp3")).toBeInTheDocument();
  });

  it("says it replaces the copy in the library after Use new", () => {
    renderReview(
      reviewOf(
        readyFile({
          collision_choice: "mine",
          collision: {
            libraryPathId: "lp-1",
            relativePath: "Radiohead/OK Computer/01 Airbag.mp3",
            album: "OK Computer",
            existing: makeQuality({ bitrateKbps: 192 }),
            candidate: makeQuality(),
          },
        })
      )
    );

    expect(within(row(/Airbag/)).getByText("Replaces your copy")).toBeInTheDocument();
    expect(screen.getByText("It replaces the copy you have")).toBeInTheDocument();
    expect(screen.getByText("Yours is MP3 192 kbps. Your playlists keep the song.")).toBeInTheDocument();
  });
});

describe("a file kept with its own tags", () => {
  beforeEach(resetApiHooks);

  it("saves a changed tag when its field is left and nothing when it did not change", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(localFile()));
    const title = screen.getByRole("textbox", { name: "Title" });

    expect(screen.getByText("Added with its own tags")).toBeInTheDocument();
    expect(screen.getByText("Goes to Music / Me / Demo take.mp3")).toBeInTheDocument();

    await user.click(title);
    await user.tab();
    expect(steps.saveOwn).not.toHaveBeenCalled();

    await user.type(title, " 2");
    await user.tab();

    expect(steps.saveOwn).toHaveBeenCalledTimes(1);
    expect(steps.saveOwn).toHaveBeenCalledWith(
      { batchId: "batch-1", files: [{ fileId: "l", tags: makeOwnTags({ title: "Demo take 2", artist: "Me" }) }] },
      expect.anything()
    );
  });

  it("goes back to the file's tags", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(localFile()));

    await user.click(screen.getByRole("button", { name: "Back to the file's tags" }));

    expect(steps.keepOwn).toHaveBeenCalledWith({ batchId: "batch-1", fileIds: ["l"] }, expect.anything());
  });

  it("saves the tags filled from the file name at once", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(localFile({ original_name: "Me - Demo take (final).mp3" })));

    await user.click(screen.getByRole("button", { name: "Fill from the file name" }));

    expect(steps.saveOwn).toHaveBeenCalledWith(
      {
        batchId: "batch-1",
        files: [{ fileId: "l", tags: makeOwnTags({ title: "Demo take (final)", artist: "Me" }) }],
      },
      expect.anything()
    );
  });

  it("drops the cover when No cover is chosen", async () => {
    const user = userEvent.setup();
    const tags = makeOwnTags({ title: "Demo take", artist: "Me", cover: "file" });
    renderReview(reviewOf(localFile({ own_tags: tags, facts: makeFacts({ hasCover: true }) })));
    const cover = screen.getByRole("combobox", { name: "Cover" });

    expect(within(cover).getByRole("option", { name: "The one in the file" })).toBeInTheDocument();
    await user.selectOptions(cover, "No cover");

    expect(steps.saveOwn).toHaveBeenCalledWith(
      { batchId: "batch-1", files: [{ fileId: "l", tags: { ...tags, cover: "none" } }] },
      expect.anything()
    );
  });

  it("offers the file's picture only when the file has one", () => {
    renderReview(reviewOf(localFile()));

    const cover = screen.getByRole("combobox", { name: "Cover" });

    expect(within(cover).queryByRole("option", { name: "The one in the file" })).not.toBeInTheDocument();
    expect(within(cover).getByRole("option", { name: "Choose an image" })).toBeInTheDocument();
  });

  it("uploads an image as the cover and saves the choice", async () => {
    renderReview(reviewOf(localFile()));
    const image = new File(["img"], "cover.png", { type: "image/png" });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]:not([multiple])');

    if (input === null) throw new Error("the cover input is missing");
    fireEvent.change(input, { target: { files: [image] } });

    await waitFor(() =>
      expect(steps.saveOwn).toHaveBeenCalledWith(
        {
          batchId: "batch-1",
          files: [{ fileId: "l", tags: makeOwnTags({ title: "Demo take", artist: "Me", cover: "image" }) }],
        },
        expect.anything()
      )
    );
    expect(queries.coverUpload).toHaveBeenCalledWith("l", image);
  });

  it("saves nothing when the image could not be uploaded", async () => {
    queries.coverUpload.mockResolvedValueOnce(false);
    renderReview(reviewOf(localFile()));
    const input = document.querySelector<HTMLInputElement>('input[type="file"]:not([multiple])');

    if (input === null) throw new Error("the cover input is missing");
    fireEvent.change(input, { target: { files: [new File(["img"], "cover.png")] } });

    await waitFor(() => expect(queries.coverUpload).toHaveBeenCalled());
    expect(steps.saveOwn).not.toHaveBeenCalled();
  });

  it("asks for a title and an artist while one is missing", () => {
    renderReview(
      reviewOf(localFile({ status: "pending_match", own_tags: makeOwnTags({ title: "Demo take" }), destination: null }))
    );

    expect(within(row(/Demo take/)).getByText("Needs a title")).toBeInTheDocument();
    expect(screen.getByText("It needs a title and an artist before it can be added")).toBeInTheDocument();
    expect(screen.queryByText("It needs a new title")).not.toBeInTheDocument();
  });

  it("asks for a new title when its place in the library is taken", () => {
    renderReview(
      reviewOf(
        localFile({ status: "pending_match", destination: { libraryLabel: "", relativePath: "Me/Demo take.mp3" } })
      )
    );

    expect(within(row(/Demo take/)).getByText("Needs a new title")).toBeInTheDocument();
    expect(screen.getByText(/Another song in your library already uses the place/)).toBeInTheDocument();
    expect(screen.queryByText(/^Goes to/)).not.toBeInTheDocument();
  });

  it("says the file could not be placed when no place was found at all", () => {
    renderReview(reviewOf(localFile({ status: "pending_match", destination: null })));

    expect(screen.getByText(/It could not be placed in your library with these tags/)).toBeInTheDocument();
  });
});

describe("files that are already settled", () => {
  beforeEach(resetApiHooks);

  it("puts back a file the person left out", async () => {
    const user = userEvent.setup();
    renderReview(reviewOf(unknownFile({ status: "discarded", restorable: true })));

    expect(screen.getByText("You left this file out")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Put it back" }));

    expect(steps.restore).toHaveBeenCalledWith({ fileId: "u" }, expect.anything());
    expect(screen.getByText("Put back track07.mp3")).toBeInTheDocument();
  });

  it("offers no way back for a left-out file whose upload is gone", () => {
    renderReview(reviewOf(unknownFile({ status: "discarded", restorable: false })));

    expect(screen.getByText("It is not added.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Put it back" })).not.toBeInTheDocument();
  });

  it("explains a second copy that was left out and swaps to it", async () => {
    const user = userEvent.setup();
    const leftOut = readyFile({ id: "o", original_name: "airbag-128.mp3", status: "discarded", twin_of: "r" });
    renderReview(reviewOf(readyFile({ facts: makeFacts(), twin_of: "o" }), leftOut));

    await user.click(row(/airbag-128\.mp3/));

    expect(within(row(/airbag-128\.mp3/)).getByText("Second copy of Airbag")).toBeInTheDocument();
    expect(screen.getByText("Left out: a second copy of Airbag")).toBeInTheDocument();
    expect(screen.getByText(/The one being added is/)).toHaveTextContent(
      "The one being added is airbag.mp3 (MP3 320 kbps)."
    );

    await user.click(screen.getByRole("button", { name: "Use this one instead" }));

    expect(steps.twinSwap).toHaveBeenCalledWith({ fileId: "o" }, expect.anything());
  });

  it("says which copy was kept when the kept one still waits", async () => {
    const user = userEvent.setup();
    const kept = unknownFile({ twin_of: "o", facts: makeFacts() });
    const leftOut = unknownFile({ id: "o", original_name: "track07 (1).mp3", status: "discarded", twin_of: "u" });
    renderReview(reviewOf(kept, leftOut));

    await user.click(screen.getByRole("tab", { name: /Identified/ }));
    await user.click(row(/track07 \(1\)\.mp3/));

    expect(screen.getByText(/The one we kept is/)).toHaveTextContent("The one we kept is track07.mp3 (MP3 320 kbps).");
  });

  it("explains a song the library already had, one that was added and one that failed", async () => {
    const user = userEvent.setup();
    renderReview(
      makeBatch({
        status: "partial",
        total_files: 4,
        files: [
          readyFile({ id: "h", original_name: "had.mp3", status: "already_in_library" }),
          readyFile({ id: "d", original_name: "done.mp3", status: "imported" }),
          localFile({ id: "ld", status: "imported" }),
          makeFile({ id: "f", original_name: "broken.mp3", status: "failed" }),
        ],
      })
    );

    await user.click(row(/had\.mp3|You had it/));
    expect(screen.getByText(/the same recording that is already in your library/)).toBeInTheDocument();

    await user.click(row(/Demo take/));
    expect(screen.getByText("Added to your library")).toBeInTheDocument();
    expect(screen.getByText("Audio file", { selector: "b" })).toBeInTheDocument();
    expect(screen.queryByText("It is")).not.toBeInTheDocument();

    await user.click(row(/broken\.mp3/));
    expect(screen.getByText(/This file could not be read\. It may be cut off or damaged/)).toBeInTheDocument();
    expect(within(row(/broken\.mp3/)).getByText("It could not be read")).toBeInTheDocument();
  });
});

describe("the files of one album", () => {
  beforeEach(resetApiHooks);

  it("lists the versions only when the catalog has more than one and changes to the one picked", async () => {
    const user = userEvent.setup();
    queries.albumGroup = { data: albumGroup(1), isError: false };
    const view = renderReview(reviewOf(...albumFiles()));

    expect(screen.queryByText("Which version of the album")).not.toBeInTheDocument();
    expect(screen.getByText("Goes to Music / Radiohead / OK Computer")).toBeInTheDocument();

    queries.albumGroup = { data: albumGroup(2), isError: false };
    view.show(reviewOf(...albumFiles().map((file) => ({ ...file, tag_album: "OK Computer" }))));

    expect(screen.getByText("Which version of the album")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /OK Computer \(Deluxe\)/ })).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: /^OK Computer.*3 songs/ }));
    expect(steps.edition).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /OK Computer \(Deluxe\)/ }));

    expect(steps.edition).toHaveBeenCalledWith(
      { batchId: "batch-1", albumId: "alb-1", editionId: "alb-2" },
      expect.anything()
    );
    expect(screen.getByText("Album version changed")).toBeInTheDocument();
  });

  it("assigns a file to another song of the album, or to none", async () => {
    const user = userEvent.setup();
    queries.albumGroup = { data: albumGroup(1), isError: false };
    renderReview(reviewOf(...albumFiles()));
    const select = screen.getByRole("combobox", { name: "Song for 02.mp3" });

    expect(select).toHaveValue("cat:2");
    expect(screen.getByText("different length")).toBeInTheDocument();
    expect(screen.getByText("+1 s")).toBeInTheDocument();

    await user.selectOptions(select, "cat:3");
    expect(steps.assign).toHaveBeenLastCalledWith({ fileId: "a2", trackId: "cat:3" });

    await user.selectOptions(select, "Leave for later");
    expect(steps.assign).toHaveBeenLastCalledWith({ fileId: "a2", trackId: null });
  });

  it("lets a file that fits no song leave the album", async () => {
    const user = userEvent.setup();
    queries.albumGroup = { data: albumGroup(1), isError: false };
    const misfit = unknownFile({ id: "m", original_name: "hidden.mp3", duration_ms: 61_000, group_album_id: "alb-1" });
    renderReview(reviewOf(...albumFiles(), misfit));

    expect(within(row(/hidden\.mp3/)).getByText("Doesn't fit its album")).toBeInTheDocument();
    expect(screen.getByText(/It lasts 1:01 and does not fit a song on this album/)).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Song for hidden.mp3" })).toHaveValue("");
    expect(screen.getByText("not on this album")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Treat it as its own song" }));

    expect(steps.leave).toHaveBeenCalledWith({ fileId: "m" }, expect.anything());
    expect(screen.getByText("Taken out of the album")).toBeInTheDocument();
  });

  it("keeps a file whose length stopped fitting inside its album, and goes back and forth between the two", async () => {
    const user = userEvent.setup();
    queries.albumGroup = { data: albumGroup(2), isError: false };
    const long = readyFile({
      id: "l",
      original_name: "long.mp3",
      status: "pending_match",
      duration_ms: 200_000,
      group_album_id: "alb-1",
      identity_conflict: {
        kind: "length",
        matched: { externalId: "cat:1", artist: "Radiohead", title: "Airbag" },
        observed: { artist: null, title: null },
      },
    });
    renderReview(reviewOf(...albumFiles(), long));

    await user.click(screen.getByRole("tab", { name: /Identified/ }));
    await user.click(row(/OK Computer/));

    expect(screen.getByRole("combobox", { name: "Song for long.mp3" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "We found Airbag by Radiohead, but your file lasts 3:20 and that song lasts 4:44. It is probably another version."
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Check its version" }));

    expect(screen.getByRole("tab", { name: /Need your help/ })).toHaveAttribute("aria-selected", "true");
    expect(row(/long\.mp3/)).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("tab", { name: /Need your help/ }));
    await user.click(row(/long\.mp3/));
    await user.click(screen.getByRole("button", { name: "Back to OK Computer" }));

    expect(screen.getByRole("tab", { name: /Identified/ })).toHaveAttribute("aria-selected", "true");
    expect(row(/OK Computer/)).toHaveAttribute("aria-selected", "true");
  });

  it("breaks the album up", async () => {
    const user = userEvent.setup();
    queries.albumGroup = { data: albumGroup(1), isError: false };
    renderReview(reviewOf(...albumFiles()));

    await user.click(screen.getByRole("button", { name: "These aren't an album" }));

    expect(steps.dissolve).toHaveBeenCalledWith({ batchId: "batch-1", albumId: "alb-1" }, expect.anything());
    expect(screen.getByText("They aren't an album any more")).toBeInTheDocument();
  });

  it("says when the album could not be loaded", () => {
    queries.albumGroup = { data: undefined, isError: true };
    renderReview(reviewOf(...albumFiles()));

    expect(screen.getByText("This album could not be loaded.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "These aren't an album" })).not.toBeInTheDocument();
  });

  it("shows an added album without anything left to change", () => {
    queries.albumGroup = { data: albumGroup(2), isError: false };
    renderReview(
      makeBatch({
        status: "completed",
        total_files: 2,
        imported_files: 2,
        files: albumFiles().map((file) => ({ ...file, status: "imported" as const })),
      })
    );

    expect(screen.getByText("Added to your library")).toBeInTheDocument();
    expect(within(row(/OK Computer/)).getByText("Added")).toBeInTheDocument();
    expect(screen.queryByText("Which version of the album")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Song for 01.mp3" })).not.toBeInTheDocument();
  });
});
