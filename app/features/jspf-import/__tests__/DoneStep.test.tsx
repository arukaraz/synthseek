import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const flow = vi.hoisted(() => ({ openForTarget: vi.fn() }));

vi.mock("@features/search/components/ContentRequestFlow", () => ({
  useContentRequestFlow: () => ({ openForTarget: flow.openForTarget }),
}));

vi.mock("@features/content-detail", () => ({
  playlistLibraryTarget: (args: { id: string; name: string }) => ({ kind: "playlist", ...args }),
}));

import { DoneStep } from "../steps/DoneStep";
import type { CommitImportReport } from "../types";

function report(overrides: Partial<CommitImportReport> = {}): CommitImportReport {
  return {
    attempted: 1,
    imported: 1,
    alreadyExisted: 0,
    unmatchedTracks: 3,
    failed: 0,
    collections: [{ index: 0, type: "playlist", id: "pl-9", name: "Flow semanal" }],
    ...overrides,
  };
}

describe("DoneStep", () => {
  it("sums the import up and opens the one playlist it made", async () => {
    const onClose = vi.fn();
    render(<DoneStep report={report()} counts={{ downloads: 18, held: 4, notFound: 3 }} onClose={onClose} />);

    expect(screen.getByText("Flow semanal is in your library")).toBeInTheDocument();
    expect(screen.getByText("22 songs. 18 downloading.")).toBeInTheDocument();
    expect(screen.getByText("18 songs downloading")).toBeInTheDocument();
    expect(screen.getByText("4 songs you already had, ready to play")).toBeInTheDocument();
    expect(screen.getByText("3 songs not found, left out")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Open playlist" }));
    expect(onClose).toHaveBeenCalled();
    expect(flow.openForTarget).toHaveBeenCalledWith(expect.objectContaining({ id: "pl-9", name: "Flow semanal" }));
  });

  it("offers only Done when the import made an album or several collections", () => {
    render(
      <DoneStep
        report={report({ collections: [{ index: 0, type: "album", id: "al-1", name: "Album" }] })}
        counts={{ downloads: 0, held: 4, notFound: 0 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText("4 songs, ready to play. Nothing to download.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open playlist" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it("names the lists that could not be imported beside the one that was", () => {
    render(
      <DoneStep
        report={report({ attempted: 2, failed: 1 })}
        counts={{ downloads: 2, held: 0, notFound: 0 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText("1 list could not be imported")).toBeInTheDocument();
  });

  it("says nothing could be imported when no collection landed", () => {
    render(
      <DoneStep
        report={report({ imported: 0, failed: 1, collections: [] })}
        counts={{ downloads: 2, held: 0, notFound: 0 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Nothing could be imported");
  });
});
