import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const spies = vi.hoisted(() => ({
  searchQuery: { data: undefined as unknown, isLoading: false, isError: false },
  discardMutate: vi.fn(),
  matchMutate: vi.fn(),
  resolveMutate: vi.fn(),
}));

vi.mock("@hooks/api", () => ({
  useDiscardDropImportFile: () => ({ mutate: spies.discardMutate, isPending: false }),
  useMatchDropImportFile: () => ({ mutate: spies.matchMutate, isPending: false }),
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

describe("CheckStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    spies.searchQuery.data = undefined;
  });

  it("puts the files that wait for the user in the help box and the rest below with a status", () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    expect(screen.getByText("2 files need your help")).toBeInTheDocument();
    expect(screen.getByText("2 of 4 done")).toBeInTheDocument();
    const box = screen.getByRole("region", { name: "Needs your help" });
    expect(within(box).getByText("track07.mp3")).toBeInTheDocument();
    expect(within(box).getByText("Ya no")).toBeInTheDocument();
    expect(within(box).queryByText("Dime la razon")).not.toBeInTheDocument();

    const list = screen.getByRole("list");
    expect(within(list).getByText("Added")).toBeInTheDocument();
    expect(within(list).getByText("You had it")).toBeInTheDocument();
  });

  it("keeps the old copy or uses the new one straight from the row", async () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Use new FLAC 16/44.1" }));
    expect(spies.resolveMutate).toHaveBeenCalledWith({ fileId: "d", choice: "mine" });

    await userEvent.click(screen.getByRole("button", { name: "Keep old MP3 192 kbps" }));
    expect(spies.resolveMutate).toHaveBeenCalledWith({ fileId: "d", choice: "existing" });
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
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Find it" }));
    expect(screen.getByText("Pick the song this file is")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "This one" }));

    expect(spies.matchMutate).toHaveBeenCalledWith({ fileId: "c", externalId: "deezer:1" });
  });

  it("offers a remove button for a file to find but not for a copy to choose", async () => {
    render(<CheckStep batch={waitingBatch()} rejected={[]} />);

    await userEvent.click(screen.getByRole("button", { name: "Remove track07.mp3" }));
    expect(spies.discardMutate).toHaveBeenCalledWith({ fileId: "c" });
    expect(screen.queryByRole("button", { name: "Remove song.mp3" })).not.toBeInTheDocument();
  });

  it("titles a running batch as adding and shows no help box when nothing waits", () => {
    render(
      <CheckStep
        batch={makeBatch({ status: "processing", total_files: 2, files: [makeFile({ status: "importing" })] })}
        rejected={[]}
      />
    );

    expect(screen.getByText("Adding your songs")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Needs your help" })).not.toBeInTheDocument();
  });
});
