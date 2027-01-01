import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FakeAudio } from "@test/mocks/audio.mock";

const spies = vi.hoisted(() => ({
  approve: vi.fn(),
  discard: vi.fn(),
}));

vi.mock("@hooks/api", () => ({
  useApproveHeldImport: () => ({ mutate: spies.approve, isPending: false }),
  useDiscardHeldImport: () => ({ mutate: spies.discard, isPending: false }),
}));
vi.mock("@hooks/ui/player", () => ({
  playerActions: { pauseHere: vi.fn(), resumeHere: vi.fn() },
  playerSnapshot: () => ({ playing: false, volume: 1, muted: false }),
  subscribePlayer: () => () => undefined,
}));

import { catalogPreviewClip } from "@hooks/ui/trackPreview";
import { resetTrackPreview, togglePreview } from "@hooks/ui/trackPreview/store";

import { ReviewCandidate } from "../components/ReviewCandidate";
import type { ImportReviewItem } from "../types";
import { makeReviewItem } from "./factories";

function renderCandidate(item: ImportReviewItem, options: { siblings?: number; open?: boolean } = {}) {
  const view = render(<ReviewCandidate item={item} index={0} siblings={options.siblings ?? 0} />);
  if (options.open ?? true) fireEvent.click(screen.getByRole("button", { name: /^Show details of / }));
  return view;
}

describe("ReviewCandidate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    FakeAudio.reset();
    vi.stubGlobal("Audio", FakeAudio);
  });

  afterEach(() => {
    cleanup();
    resetTrackPreview();
    vi.unstubAllGlobals();
  });

  it("starts closed as one row: play, the song with its artist, the reason, and the chevron", () => {
    renderCandidate(makeReviewItem(), { open: false });

    expect(screen.getByRole("button", { name: /^Play the file / })).toBeInTheDocument();
    expect(screen.getByText("Requested Song")).toBeInTheDocument();
    expect(screen.getByText("Requested Artist")).toBeInTheDocument();
    expect(screen.getByText("Fingerprint mismatch")).toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Show details of Requested Song - Requested Artist" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument();

    fireEvent.click(toggle);

    expect(screen.getByRole("button", { name: /^Hide details of / })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("names a file by its number, source and size when the track holds more than one", () => {
    renderCandidate(makeReviewItem(), { open: false, siblings: 1 });

    expect(screen.getByText("File 1")).toBeInTheDocument();
    expect(screen.getByText("Slskd · 12.0 MB")).toBeInTheDocument();
    expect(screen.queryByText("Requested Song")).not.toBeInTheDocument();
  });

  it("compares the requested artist and title against what the fingerprint found, marking the words that differ", () => {
    renderCandidate(makeReviewItem({ evidence: { artist: "Requested Tribute", title: "Requested Song" } }));

    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: "Requested" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "This file" })).toBeInTheDocument();
    const artistRow = within(table).getByRole("row", { name: /Artist/ });
    expect(within(artistRow).getByText("Tribute").tagName).toBe("MARK");
    expect(within(artistRow).getByText("Artist", { selector: "del" })).toBeInTheDocument();
    expect(within(artistRow).queryByText("Requested", { selector: "del" })).not.toBeInTheDocument();
    expect(within(artistRow).getByText("differs")).toBeInTheDocument();
    const titleRow = within(table).getByRole("row", { name: /Title/ });
    expect(within(titleRow).getByText("matches")).toBeInTheDocument();
  });

  it("shows the artist similarity as a meter with its figure", () => {
    renderCandidate(makeReviewItem());

    const meter = screen.getByRole("meter", { name: "32 / 100 artist match" });
    expect(meter).toHaveAttribute("aria-valuenow", "32");
  });

  it("states the length difference for a duration mismatch", () => {
    renderCandidate(
      makeReviewItem({
        reason: "duration_mismatch",
        evidence: { artist: null, title: null, score: null, observedDurationMs: 250_000, expectedDurationMs: 210_000 },
      })
    );

    expect(screen.getByText("3:30")).toBeInTheDocument();
    expect(screen.getByText("4:10")).toBeInTheDocument();
    expect(screen.getByText("(+0:40)")).toBeInTheDocument();
  });

  it("falls back to the evidence sentence when no comparison was recorded", () => {
    renderCandidate(makeReviewItem({ reason: "verify_failed" }));

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(
      screen.getByText("This file was rejected before the granular checks started recording evidence.")
    ).toBeInTheDocument();
  });

  it("shows the original filename, the source, the peer and the size", () => {
    renderCandidate(makeReviewItem());

    expect(screen.getByText("peer-copy.flac")).toBeInTheDocument();
    expect(screen.getByText("Slskd")).toBeInTheDocument();
    expect(screen.getByText("peer-one")).toBeInTheDocument();
    expect(screen.getByText("12.0 MB")).toBeInTheDocument();
  });

  it("shows the format the file holds, and no warning when its name agrees", () => {
    renderCandidate(makeReviewItem());

    expect(screen.getByText("FLAC · 16-bit / 44.1 kHz")).toBeInTheDocument();
    expect(screen.queryByText(/although its name ends in/)).not.toBeInTheDocument();
    expect(screen.queryByText(/already has a copy/)).not.toBeInTheDocument();
  });

  it("warns that an MP3 named as a FLAC keeps that name if it is approved", () => {
    const mp3 = { format: "mp3", lossless: false, bitrateKbps: null, bitsPerSample: null, sampleRate: null };
    renderCandidate(makeReviewItem({ file: { ...mp3, misnamed: true } }));

    expect(screen.getByText("MP3")).toBeInTheDocument();
    expect(
      screen.getByText("This file holds MP3, although its name ends in .flac. Approving it keeps that name.")
    ).toBeInTheDocument();
  });

  it("shows no format for a file that could not be read", () => {
    renderCandidate(makeReviewItem({ file: null }));

    expect(screen.queryByTitle("Format")).not.toBeInTheDocument();
    expect(screen.getByText("12.0 MB")).toBeInTheDocument();
  });

  it("says what approving and discarding do when the library already has the song", async () => {
    const user = userEvent.setup();
    renderCandidate(makeReviewItem({ track: { status: "complete" } }));

    expect(screen.getByText(/replaces it only if this one is better/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Discard" }));

    expect(
      screen.getByText(
        "The held copy is deleted and the source stays blocked. The copy in your library stays as it is."
      )
    ).toBeInTheDocument();
  });

  it("omits the peer when the source has none", () => {
    renderCandidate(makeReviewItem({ source: "ytdlp", sourceUsername: "" }));

    expect(screen.getByText("YouTube")).toBeInTheDocument();
    expect(screen.queryByText("peer-one")).not.toBeInTheDocument();
  });

  it("plays the held file from its own button", async () => {
    const user = userEvent.setup();
    renderCandidate(makeReviewItem());

    await user.click(screen.getByRole("button", { name: "Play the file Requested Song - Requested Artist" }));

    expect(FakeAudio.only().src).toBe("/api/v1/review/held-1/audio");
  });

  it("offers to stop the file once it sounds", async () => {
    const user = userEvent.setup();
    renderCandidate(makeReviewItem());

    await user.click(screen.getByRole("button", { name: "Play the file Requested Song - Requested Artist" }));
    act(() => FakeAudio.only().emit("playing"));

    expect(screen.getByRole("button", { name: "Stop the file Requested Song - Requested Artist" })).toBeInTheDocument();
  });

  it("silences a catalog preview that was sounding, on the one audio element", async () => {
    const user = userEvent.setup();
    renderCandidate(makeReviewItem());
    act(() => togglePreview(catalogPreviewClip("catalog-1", "Other Song")));

    await user.click(screen.getByRole("button", { name: "Play the file Requested Song - Requested Artist" }));

    expect(FakeAudio.made).toHaveLength(1);
    expect(FakeAudio.only().src).toBe("/api/v1/review/held-1/audio");
  });

  it("approves without a confirmation step", async () => {
    const user = userEvent.setup();
    renderCandidate(makeReviewItem());

    await user.click(screen.getByRole("button", { name: "Approve" }));

    expect(spies.approve).toHaveBeenCalledWith({ id: "held-1" });
  });

  it("says how many other files of the track an approval discards", () => {
    renderCandidate(makeReviewItem(), { siblings: 1 });

    const approve = screen.getByRole("button", { name: /Approve this file/ });
    expect(approve).toHaveTextContent("· discards 1 other");
  });

  it("discards only after a confirmation that names the track", async () => {
    const user = userEvent.setup();
    renderCandidate(makeReviewItem());

    await user.click(screen.getByRole("button", { name: "Discard" }));
    expect(spies.discard).not.toHaveBeenCalled();
    expect(screen.getByText("Discard the file for Requested Song?")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Discard file" }));

    expect(spies.discard).toHaveBeenCalledWith({ id: "held-1" });
  });

  it("tells the confirmation that other files of the track still wait", async () => {
    const user = userEvent.setup();
    renderCandidate(makeReviewItem(), { siblings: 1 });

    await user.click(screen.getByRole("button", { name: "Discard" }));

    expect(
      screen.getByText(
        "The held copy is deleted and the source stays blocked. 1 other file for this track still waits for a decision."
      )
    ).toBeInTheDocument();
  });

  it("hides play and approve for a failed file and explains why", () => {
    renderCandidate(makeReviewItem({ status: "import_failed", error: "importFailedAfterMove" }));

    expect(screen.queryByRole("button", { name: /^Play / })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard" })).toBeInTheDocument();
    expect(
      screen.getByText("The held copy is gone, so discarding this entry is the only action left.")
    ).toBeInTheDocument();
  });

  it("disables the actions while the file is importing", () => {
    renderCandidate(makeReviewItem({ status: "importing" }));

    expect(screen.getByRole("button", { name: "Approve" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled();
  });
});
