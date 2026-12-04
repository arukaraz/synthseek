import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MusicTrack } from "@api/__generated__/types";

const search = vi.hoisted(() => ({ data: undefined as unknown }));

vi.mock("@hooks/api", () => ({
  useSearchContent: () => ({ data: search.data, isLoading: false, isError: false }),
}));

import { ReviewPanel } from "../components/ReviewPanel";
import { trackKey } from "../helpers";
import type { ImportPreviewResult, PickedTrack, TrackCoverage } from "../types";

const SONG = {
  id: "deezer:5",
  title: "Interludio (Live)",
  artist: "Marea Sur",
  duration_ms: 120000,
  images: [],
  album: { images: [] },
} as unknown as MusicTrack;

function coverage(overrides: Partial<TrackCoverage> = {}): TrackCoverage {
  return {
    title: "Cerca del mar",
    artist: "Los Faros",
    image: null,
    durationMs: 200_000,
    matched: true,
    method: "isrc",
    alreadyInLibrary: false,
    ...overrides,
  };
}

const PREVIEW: ImportPreviewResult = {
  collections: [
    {
      name: "Flow semanal",
      type: "playlist",
      total: 3,
      matched: 2,
      unmatched: 1,
      alreadyInLibrary: 1,
      tracks: [
        coverage(),
        coverage({ title: "Fue tan poco", artist: "Alex Rivera", alreadyInLibrary: true }),
        coverage({ title: "Interludio", artist: "Marea Sur", matched: false, method: "unmatched" }),
      ],
    },
  ],
};

describe("ReviewPanel", () => {
  beforeEach(() => {
    search.data = { results: { tracks: { items: [SONG] } } };
  });

  it("names the playlist, counts what downloads and what is held, and boxes the songs not found", () => {
    render(
      <ReviewPanel
        preview={PREVIEW}
        selected={new Set([trackKey(0, 0), trackKey(0, 1)])}
        picks={new Map()}
        onToggleTrack={vi.fn()}
        onPickTrack={vi.fn()}
      />
    );

    expect(screen.getByText("Flow semanal")).toBeInTheDocument();
    expect(screen.getByText("1 to download")).toBeInTheDocument();
    expect(screen.getByText("1 already yours")).toBeInTheDocument();
    const box = screen.getByRole("region", { name: "1 song not found, it stays out" });
    expect(within(box).getByText("Interludio")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Include Cerca del mar" })).toBeChecked();
    expect(screen.queryByRole("checkbox", { name: "Include Interludio" })).not.toBeInTheDocument();
  });

  it("finds a missing song in the catalog and hands the pick up", async () => {
    const onPickTrack = vi.fn();
    render(
      <ReviewPanel
        preview={PREVIEW}
        selected={new Set()}
        picks={new Map()}
        onToggleTrack={vi.fn()}
        onPickTrack={onPickTrack}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Find Interludio" }));
    await userEvent.click(screen.getByRole("button", { name: "This one" }));

    expect(onPickTrack).toHaveBeenCalledWith(0, 2, SONG);
  });

  it("moves a picked song out of the box and into Found, marked as picked", () => {
    const picks = new Map<string, PickedTrack>([[trackKey(0, 2), { collection: 0, track: 2, song: SONG }]]);
    render(
      <ReviewPanel
        preview={PREVIEW}
        selected={new Set([trackKey(0, 2)])}
        picks={picks}
        onToggleTrack={vi.fn()}
        onPickTrack={vi.fn()}
      />
    );

    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Include Interludio (Live)" })).toBeChecked();
    expect(screen.getByText("You picked it")).toBeInTheDocument();
    expect(screen.getByText("1 to download")).toBeInTheDocument();
  });
});
