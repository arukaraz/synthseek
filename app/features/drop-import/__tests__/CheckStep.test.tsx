import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const spies = vi.hoisted(() => ({
  searchQuery: { data: undefined as unknown, isLoading: false, isError: false },
  discardMutate: vi.fn(),
  matchMutate: vi.fn(),
  matchMutateAsync: vi.fn(),
  resolveMutate: vi.fn(),
}));

vi.mock("@hooks/api", () => ({
  useDiscardDropImportFile: () => ({ mutate: spies.discardMutate, isPending: false }),
  useMatchDropImportFile: () => ({
    mutate: spies.matchMutate,
    mutateAsync: spies.matchMutateAsync,
    isPending: false,
  }),
  useResolveDropImportCollision: () => ({ mutate: spies.resolveMutate, isPending: false }),
  useSearchContent: () => spies.searchQuery,
}));

import { CheckStep } from "../components/CheckStep";
import { makeBatch, makeFile } from "./fixtures";

const collision = {
  libraryPathId: "lp-1",
  relativePath: "Alex Rivera/Old Album/Ya no.mp3",
  album: "Old Album",
  existing: { format: "mp3", lossless: false, bitrateKbps: 192, sampleRate: 44100, bitsPerSample: null },
  candidate: { format: "flac", lossless: true, bitrateKbps: 900, sampleRate: 44100, bitsPerSample: 16 },
};

function waitingBatch() {
  return makeBatch({
    status: "partial",
    total_files: 4,
    imported_files: 1,
    already_in_library_files: 1,
    pending_files: 2,
    files: [
      makeFile({ id: "a", tag_title: "Dime la razon", tag_artist: "Alex Rivera" }),
      makeFile({ id: "b", tag_title: "Fue tan poco", status: "already_in_library" }),
      makeFile({ id: "c", original_name: "track07.mp3", status: "pending_match" }),
      makeFile({ id: "d", tag_title: "Ya no", status: "awaiting_choice", collision }),
    ],
  });
}

function filterBatch() {
  return makeBatch({
    status: "processing",
    total_files: 6,
    pending_files: 3,
    files: [
      makeFile({ id: "u", original_name: "track07.mp3", tag_artist: "Eminem", status: "pending_match" }),
      makeFile({
        id: "k",
        original_name: "Alex Rivera - Dime La Razón.mp3",
        status: "pending_match",
        identity_conflict: {
          kind: "audio",
          matched: { externalId: "deezer:9", artist: "Alex Rivera", title: "Dime La Razón" },
          observed: { artist: "Conjunto Primavera", title: "Te Lloré" },
        },
      }),
      makeFile({ id: "d", original_name: "Ya no.mp3", status: "awaiting_choice", collision }),
      makeFile({ id: "i1", original_name: "Fue tan poco.mp3", status: "identified" }),
      makeFile({ id: "i2", original_name: "Lo nuestro.mp3", status: "importing" }),
      makeFile({ id: "f", original_name: "Otra.mp3", status: "failed" }),
    ],
  });
}

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
}

function waitingNames(): string[] {
  const box = screen.getByRole("region", { name: "Need your help" });
  return within(box)
    .getAllByRole("button", { name: /^Show details of / })
    .map((button) => button.getAttribute("aria-label")?.replace("Show details of ", "") ?? "");
}

describe("CheckStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    spies.searchQuery.data = undefined;
  });

  it("opens on the tab of files that wait, each named by its file, and keeps the rest under Identified", async () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    expect(screen.getByText("2 files need your help")).toBeInTheDocument();
    expect(screen.getByText("2 of 4 done")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /^Need your help\s*2$/ })).toHaveAttribute("aria-selected", "true");
    const box = screen.getByRole("region", { name: "Need your help" });
    expect(within(box).getByText("track07.mp3")).toBeInTheDocument();
    expect(within(box).getByText("song.mp3")).toBeInTheDocument();
    expect(within(box).queryByText("Ya no")).not.toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Identified" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: /^Identified\s*2$/ }));

    const list = screen.getByRole("list", { name: "Identified" });
    expect(within(list).getByText("Added")).toBeInTheDocument();
    expect(within(list).getByText("You had it")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Need your help" })).not.toBeInTheDocument();
  });

  it("splits the progress by where each file stands, sized against the whole upload, with a legend", () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    const bar = screen.getByRole("progressbar", { name: "Import progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "50");
    const widths = [...bar.querySelectorAll("[data-status]")].map((segment) => [
      segment.getAttribute("data-status"),
      segment.getAttribute("style"),
    ]);
    expect(widths).toEqual([
      ["imported", "width: 25%;"],
      ["already_in_library", "width: 25%;"],
      ["pending_match", "width: 50%;"],
    ]);
    const legend = screen.getByRole("list", { name: "Where each file stands" });
    expect(
      within(legend)
        .getAllByRole("listitem")
        .map((item) => item.textContent)
    ).toEqual(["Added 1", "You had it 1", "Needs you 2"]);
  });

  it("opens on Identified when nothing waits", () => {
    render(
      <CheckStep
        batch={makeBatch({ status: "completed", total_files: 1, files: [makeFile({ status: "imported" })] })}
        rejected={[]}
      />
    );

    expect(screen.getByRole("tab", { name: /^Identified\s*1$/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("list", { name: "Identified" })).toBeInTheDocument();
  });

  it("shows the tags of an unidentified file once its row is opened", async () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    expect(screen.queryByText("Its tags")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show details of track07.mp3" }));

    expect(screen.getByText("Which song is this?")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Its tags" })).toBeInTheDocument();
    expect(screen.getAllByText("not in its tags").length).toBeGreaterThan(0);
  });

  it("keeps the old copy or uses the new one from the opened row, beside both qualities", async () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    expect(screen.queryByRole("button", { name: "Use new FLAC 16/44.1" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show details of song.mp3" }));
    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: "In your library" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: /Quality/ })).toHaveTextContent("MP3 192 kbps");
    expect(within(table).getByRole("row", { name: /Quality/ })).toHaveTextContent("FLAC 16/44.1");

    await userEvent.click(screen.getByRole("button", { name: "Use new FLAC 16/44.1" }));
    expect(spies.resolveMutate).toHaveBeenCalledWith({ fileId: "d", choice: "mine" });

    await userEvent.click(screen.getByRole("button", { name: "Keep old MP3 192 kbps" }));
    expect(spies.resolveMutate).toHaveBeenCalledWith({ fileId: "d", choice: "existing" });
  });

  it("closes the search on a refused pick and opens the row on why, so a second pick is never the confirmation", async () => {
    spies.searchQuery.data = {
      results: {
        tracks: {
          items: [
            {
              id: "deezer:1",
              title: "Fue Tan Poco",
              artist: "Alex Rivera",
              duration_ms: 200000,
              images: [],
              album: { images: [] },
            },
          ],
        },
      },
    };
    spies.matchMutateAsync.mockResolvedValueOnce({ status: "pending_match" });
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Find it" }));
    await userEvent.click(screen.getByRole("button", { name: "This one" }));

    expect(await screen.findByRole("button", { name: "Hide details of track07.mp3" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(screen.queryByText("Pick the song this file is")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "This one" })).not.toBeInTheDocument();
  });

  it("keeps each pick's answer to its own file while another file is being searched or picked", async () => {
    spies.searchQuery.data = {
      results: {
        tracks: {
          items: [
            {
              id: "deezer:1",
              title: "Fue Tan Poco",
              artist: "Alex Rivera",
              duration_ms: 200000,
              images: [],
              album: { images: [] },
            },
          ],
        },
      },
    };
    const first = deferred<{ status: string }>();
    const second = deferred<{ status: string }>();
    spies.matchMutateAsync.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    render(<CheckStep batch={filterBatch()} rejected={[]} />);

    await userEvent.click(screen.getAllByRole("button", { name: "Find it" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "This one" }));
    await userEvent.click(screen.getByRole("button", { name: "Find it" }));
    await userEvent.click(screen.getByRole("button", { name: "This one" }));
    await act(async () => first.resolve({ status: "pending_match" }));

    expect(screen.getByRole("button", { name: "Hide details of track07.mp3" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(screen.getByRole("button", { name: "This one" })).toBeInTheDocument();
    await act(async () => second.resolve({ status: "imported" }));
    expect(screen.queryByRole("button", { name: "This one" })).not.toBeInTheDocument();
  });

  it("opens the row on why a pick was refused even when the row left the list while the import ran", async () => {
    spies.searchQuery.data = {
      results: {
        tracks: {
          items: [
            {
              id: "deezer:1",
              title: "Fue Tan Poco",
              artist: "Alex Rivera",
              duration_ms: 200000,
              images: [],
              album: { images: [] },
            },
          ],
        },
      },
    };
    const answer = deferred<{ status: string }>();
    spies.matchMutateAsync.mockReturnValueOnce(answer.promise);
    const withC = (status: "identified" | "pending_match") => {
      const batch = waitingBatch();
      return { ...batch, files: batch.files.map((file) => (file.id === "c" ? { ...file, status } : file)) };
    };
    const { rerender } = render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Find it" }));
    await userEvent.click(screen.getByRole("button", { name: "This one" }));
    rerender(<CheckStep batch={withC("identified")} rejected={[]} />);
    expect(screen.queryByRole("button", { name: /details of track07\.mp3/ })).not.toBeInTheDocument();
    rerender(<CheckStep batch={withC("pending_match")} rejected={[]} />);
    await act(async () => answer.resolve({ status: "pending_match" }));

    expect(screen.queryByRole("button", { name: "This one" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide details of track07.mp3" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
  });

  it("closes the search on a pick that went in, without opening the row", async () => {
    spies.searchQuery.data = {
      results: {
        tracks: {
          items: [
            {
              id: "deezer:1",
              title: "Fue Tan Poco",
              artist: "Alex Rivera",
              duration_ms: 200000,
              images: [],
              album: { images: [] },
            },
          ],
        },
      },
    };
    spies.matchMutateAsync.mockResolvedValueOnce({ status: "imported" });
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Find it" }));
    await userEvent.click(screen.getByRole("button", { name: "This one" }));

    await waitFor(() => expect(screen.queryByText("Pick the song this file is")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Show details of track07.mp3" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("opens the catalog search from Find it and matches the picked song", async () => {
    spies.searchQuery.data = {
      results: {
        tracks: {
          items: [
            {
              id: "deezer:1",
              title: "Fue Tan Poco",
              artist: "Alex Rivera",
              duration_ms: 200000,
              images: [],
              album: { images: [] },
            },
          ],
        },
      },
    };
    spies.matchMutateAsync.mockResolvedValueOnce({ status: "imported" });
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Find it" }));
    expect(screen.getByText("Pick the song this file is")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "This one" }));

    expect(spies.matchMutateAsync).toHaveBeenCalledWith({ fileId: "c", externalId: "deezer:1" });
  });

  it("compares what we found against what the audio says, and lets the user keep what we found anyway", async () => {
    render(
      <CheckStep
        batch={makeBatch({
          status: "partial",
          total_files: 1,
          pending_files: 1,
          files: [
            makeFile({
              id: "e",
              original_name: "Alex Rivera - Dime La Razón.mp3",
              tag_title: "Dime La Razón",
              status: "pending_match",
              identity_conflict: {
                kind: "audio",
                matched: { externalId: "deezer:9", artist: "Alex Rivera", title: "Dime La Razón" },
                observed: { artist: "Conjunto Primavera", title: "Te Lloré" },
              },
            }),
          ],
        })}
        rejected={[]}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Show details of Alex Rivera - Dime La Razón.mp3" }));

    expect(
      screen.getByText("It sounds like Conjunto Primavera - Te Lloré, not Alex Rivera - Dime La Razón")
    ).toBeInTheDocument();
    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: "We found" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Its sound" })).toBeInTheDocument();
    expect(within(table).getByText("Conjunto").tagName).toBe("MARK");
    expect(screen.getByRole("button", { name: "Find it" })).toBeInTheDocument();
    expect(spies.matchMutate).not.toHaveBeenCalled();

    const useAnyway = screen.getByRole("button", { name: "Add it as Alex Rivera - Dime La Razón anyway" });
    expect(useAnyway).toHaveTextContent("Use it anyway");
    await userEvent.click(useAnyway);
    expect(spies.matchMutate).toHaveBeenCalledWith({ fileId: "e", externalId: "deezer:9" });
  });

  it("offers no way around a tags conflict but picking the song", async () => {
    render(
      <CheckStep
        batch={makeBatch({
          status: "partial",
          total_files: 1,
          pending_files: 1,
          files: [
            makeFile({
              id: "t",
              original_name: "track.mp3",
              status: "pending_match",
              identity_conflict: {
                kind: "tags",
                matched: { externalId: "deezer:9", artist: "Conjunto Primavera", title: "Te Lloré" },
                observed: { artist: "ALEX RIVERA", title: "Dime La Razón" },
              },
            }),
          ],
        })}
        rejected={[]}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Show details of track.mp3" }));

    expect(screen.getByRole("columnheader", { name: "Its tags" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /anyway/ })).not.toBeInTheDocument();
  });

  it("offers a remove button for a file to find but not for a copy to choose", async () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Remove track07.mp3" }));
    expect(spies.discardMutate).toHaveBeenCalledWith({ fileId: "c" });
    expect(screen.queryByRole("button", { name: "Remove song.mp3" })).not.toBeInTheDocument();
  });

  it("lets the user hear each waiting file, and only the waiting ones", () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    const box = screen.getByRole("region", { name: "Need your help" });
    expect(within(box).getByRole("button", { name: "Play the file track07.mp3" })).toBeInTheDocument();
    expect(within(box).getByRole("button", { name: "Play the file song.mp3" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Play the file / })).toHaveLength(2);
  });

  it("explains beside the waiting count why files wait and what the user can do", async () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.hover(screen.getByRole("button", { name: "Why files need your help" }));

    expect((await screen.findAllByText("These files were not added yet")).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Nothing is added until you decide/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("We could not tell which song it is.").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Its sound or its tags point to a different song than the one we found.").length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText("The same song is already in your library, so you choose which copy to keep.").length
    ).toBeGreaterThan(0);
  });

  it("narrows the waiting files by a search that ignores case and accents, across the file name and its tags", async () => {
    render(<CheckStep batch={filterBatch()} rejected={[]} />);
    const search = screen.getByRole("searchbox", { name: "Search by file, title, artist or album" });

    await userEvent.type(search, "RAZON");
    expect(waitingNames()).toEqual(["Alex Rivera - Dime La Razón.mp3"]);

    await userEvent.clear(search);
    await userEvent.type(search, "eminem");
    expect(waitingNames()).toEqual(["track07.mp3"]);

    await userEvent.type(search, "zzz");
    expect(screen.queryByRole("region", { name: "Need your help" })).not.toBeInTheDocument();
    expect(screen.getByText("No file matches.")).toBeInTheDocument();
  });

  it("filters the waiting files by the reason they wait, with each reason's count", async () => {
    render(<CheckStep batch={filterBatch()} rejected={[]} />);
    expect(waitingNames()).toHaveLength(3);

    await userEvent.click(screen.getByRole("button", { name: /Filter and sort/ }));
    expect(await screen.findByRole("menuitemradio", { name: /Unknown song\s*1/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitemradio", { name: /Copy to choose/ }));
    expect(waitingNames()).toEqual(["Ya no.mp3"]);

    await userEvent.click(screen.getByRole("button", { name: /Filter and sort/ }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: /Points to another song/ }));
    expect(waitingNames()).toEqual(["Alex Rivera - Dime La Razón.mp3"]);
  });

  it("filters the identified files by their result, listing each result once", async () => {
    render(<CheckStep batch={filterBatch()} rejected={[]} />);
    await userEvent.click(screen.getByRole("tab", { name: /^Identified\s*3$/ }));

    await userEvent.click(screen.getByRole("button", { name: /Filter and sort/ }));
    expect(await screen.findAllByRole("menuitemradio", { name: /Adding/ })).toHaveLength(1);
    await userEvent.click(screen.getByRole("menuitemradio", { name: /Not added/ }));

    const list = screen.getByRole("list", { name: "Identified" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
    expect(within(list).getByText("Otra.mp3")).toBeInTheDocument();
  });

  it("titles a running batch as adding and shows no help box when nothing waits", () => {
    render(
      <CheckStep
        batch={makeBatch({ status: "processing", total_files: 2, files: [makeFile({ status: "importing" })] })}
        rejected={[]}
      />
    );

    expect(screen.getByText("Adding your songs")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Need your help" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /^Identified\s*1$/ })).toHaveAttribute("aria-selected", "true");
  });
});
