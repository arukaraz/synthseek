import { RequestStatus, type ActiveRelease, type HeldCopy } from "@api/__generated__/types";
import { render, screen, userEvent, within } from "@test/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeRequestsTrack } from "../../../__tests__/factories";
import { TrackDetailPanel } from "../TrackDetailPanel";
import type { TrackFile } from "../types";

const releaseState = vi.hoisted(() => ({ current: null as ActiveRelease | null }));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock("@hooks/api/queries/useActiveReleases", () => ({
  useTrackRelease: () => releaseState.current,
}));

const copyState = vi.hoisted(() => ({ held: null as HeldCopy | null, file: null as TrackFile | null }));

vi.mock("@hooks/api/queries/useHeldCopy", () => ({ useHeldCopy: () => copyState.held }));

vi.mock("@hooks/api/queries/useTrackFile", () => ({ useTrackFile: () => ({ data: copyState.file }) }));

vi.mock("sonner", () => ({ toast: toastMock }));

vi.mock("@hooks/api/queries/useTrackAttempts", () => ({
  useTrackAttempts: () => ({ isPending: false, isError: false, data: [] }),
}));

vi.mock("@hooks/api/queries/useRetryPolicy", () => ({
  useRetryPolicy: () => ({ data: { enabled: true, maxAttempts: 8, retriedReasons: ["not_found"] } }),
}));

function release(overrides: Partial<ActiveRelease> = {}): ActiveRelease {
  return {
    userId: "user-1",
    source: "torrent",
    releaseKey: "album|300",
    title: "Artist - Album",
    state: "fetching",
    percent: 62,
    doneBytes: 62,
    totalBytes: 100,
    etaMinutes: 1,
    albumIds: ["album-1"],
    trackRequestIds: ["track-1"],
    ...overrides,
  };
}

function renderPanel(
  overrides: Parameters<typeof makeRequestsTrack>[0] = {},
  { showPrivateDetails = true }: { showPrivateDetails?: boolean } = {}
) {
  render(<TrackDetailPanel track={makeRequestsTrack(overrides)} showPrivateDetails={showPrivateDetails} />);
}

const obtained = () => within(screen.getByRole("region", { name: "Obtained" }));
const history = () => within(screen.getByRole("region", { name: "History" }));

beforeEach(() => {
  releaseState.current = null;
  copyState.held = null;
  copyState.file = null;
  vi.clearAllMocks();
});

function file(overrides: Partial<TrackFile> = {}): TrackFile {
  return {
    format: "mp3",
    lossless: false,
    bitrateKbps: 256,
    bitsPerSample: null,
    sampleRate: 44100,
    requestedFormatMissing: false,
    ...overrides,
  };
}

describe("TrackDetailPanel quality", () => {
  const requested = () => within(screen.getByRole("region", { name: "Requested" }));

  it.each(["flac", "wav"] as const)("leaves the bitrate out of a %s request, where it means nothing", (format) => {
    renderPanel({ format, bitrate: 320 });
    expect(requested().queryByText("320 kbps")).not.toBeInTheDocument();
    expect(requested().queryByText(/quality$/)).not.toBeInTheDocument();
  });

  it("keeps the bitrate of a lossy request", () => {
    renderPanel({ format: "mp3", bitrate: 320 });
    expect(requested().getByText("320 kbps")).toBeInTheDocument();
    expect(requested().getByText(/quality$/)).toBeInTheDocument();
  });

  it("names the depth and rate of a lossless file instead of a bitrate", () => {
    copyState.file = file({ format: "flac", lossless: true, bitrateKbps: 950, bitsPerSample: 16 });
    renderPanel({ status: RequestStatus.enum.complete, format: "flac" });

    expect(obtained().getByText("FLAC · 16-bit / 44.1 kHz")).toBeInTheDocument();
  });

  it("names only the format when neither the depth nor the bitrate is known", () => {
    copyState.file = file({ format: "m4a", bitrateKbps: null });
    renderPanel({ status: RequestStatus.enum.complete });

    expect(obtained().getByText("M4A")).toBeInTheDocument();
  });

  it("says why the file is not the format asked for, only when no source had it", () => {
    copyState.file = file({ format: "m4a", bitrateKbps: 128, requestedFormatMissing: true });
    renderPanel({ status: RequestStatus.enum.complete, format: "flac" });

    expect(obtained().getByText("M4A · 128 kbps")).toBeInTheDocument();
    expect(obtained().getByText("You asked for FLAC, but none of your sources had it.")).toBeInTheDocument();
  });

  it("says nothing of a missing format when the server cannot tell that", () => {
    copyState.file = file({ format: "m4a", bitrateKbps: 128 });
    renderPanel({ status: RequestStatus.enum.complete, format: "flac" });

    expect(obtained().queryByText(/You asked for/)).not.toBeInTheDocument();
  });
});

describe("TrackDetailPanel holding a copy", () => {
  const held: HeldCopy = {
    userId: "user-1",
    trackRequestId: "track-1",
    source: "torrent",
    format: "mp3",
    bitrateKbps: 320,
  };

  it("says what it holds and what it keeps looking for", () => {
    copyState.held = held;
    renderPanel({ status: RequestStatus.enum.searching, format: "flac" });

    expect(screen.getByText("Still looking for FLAC")).toBeInTheDocument();
    expect(
      screen.getByText("Torrent has it in MP3 320 kbps. We'll use that copy if no other source has FLAC.")
    ).toBeInTheDocument();
  });

  it("does not guess a format the source did not give", () => {
    copyState.held = { ...held, format: null, bitrateKbps: null };
    renderPanel({ status: RequestStatus.enum.searching, format: "flac" });

    expect(screen.getByText(/Torrent has it in another format\./)).toBeInTheDocument();
  });

  it("stops saying it once the track is no longer searching", () => {
    copyState.held = held;
    renderPanel({ status: RequestStatus.enum.complete, format: "flac" });

    expect(screen.queryByText("Still looking for FLAC")).not.toBeInTheDocument();
  });
});

describe("TrackDetailPanel head", () => {
  it("explains a failure by its reason", () => {
    renderPanel({ status: RequestStatus.enum.failed, failure_reason: "not_found" });

    expect(screen.getByText("Not found")).toBeInTheDocument();
    expect(screen.getByText(/None of your download sources had this track/)).toBeInTheDocument();
  });

  it("shows the raw error to someone allowed to see it", () => {
    renderPanel({ status: RequestStatus.enum.failed, error: "ETIMEDOUT 10.0.0.1" });

    expect(screen.getByText("Show the technical error")).toBeInTheDocument();
    expect(screen.getByText("ETIMEDOUT 10.0.0.1")).toBeInTheDocument();
  });

  it("hides the raw error from someone who is not", () => {
    renderPanel({ status: RequestStatus.enum.failed, error: "ETIMEDOUT 10.0.0.1" }, { showPrivateDetails: false });

    expect(screen.queryByText("ETIMEDOUT 10.0.0.1")).not.toBeInTheDocument();
  });

  it("tells a cancelled track apart from a failure", () => {
    renderPanel({ status: RequestStatus.enum.cancelled });

    expect(screen.getByText(/not a failure/i)).toBeInTheDocument();
  });

  it("uses the album's percentage for a track fetched with its release", () => {
    releaseState.current = release({ percent: 62 });
    renderPanel({ status: RequestStatus.enum.downloading, progress: 10 });

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "62");
  });

  it("uses the track's own progress when no release carries it", () => {
    renderPanel({ status: RequestStatus.enum.downloading, progress: 10 });

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "10");
  });

  it("calls a track waiting in its client's queue waiting, with no progress bar", () => {
    releaseState.current = release({ state: "queued" });
    renderPanel({ status: RequestStatus.enum.downloading });

    expect(screen.getByText("Pending Download")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});

describe("TrackDetailPanel obtained box", () => {
  it("names where a complete track came from, with its item and licence", () => {
    renderPanel({
      status: RequestStatus.enum.complete,
      acquisition_source: "archive",
      acquisition_ref: "DWK155/Poldoore_-_02_-_Paradise.mp3",
      acquisition_license: "http://creativecommons.org/licenses/by-nc-nd/3.0/",
    });

    expect(obtained().getByText(/Internet Archive/)).toBeInTheDocument();
    expect(obtained().getByText("DWK155/Poldoore_-_02_-_Paradise.mp3")).toBeInTheDocument();
    expect(obtained().getByRole("link", { name: "Licence" })).toHaveAttribute(
      "href",
      "http://creativecommons.org/licenses/by-nc-nd/3.0/"
    );
  });

  it("names the release a downloading track is fetched with", () => {
    releaseState.current = release();
    renderPanel({ status: RequestStatus.enum.downloading });

    expect(obtained().getByText("Torrent")).toBeInTheDocument();
    expect(obtained().getByText("Artist - Album")).toBeInTheDocument();
  });

  it("says a failed track has no usable file yet and leaves counting its tries to what happened", () => {
    renderPanel({ status: RequestStatus.enum.failed, retry_count: 3 });

    expect(obtained().getByText("No usable file yet")).toBeInTheDocument();
    expect(obtained().queryByText(/3/)).not.toBeInTheDocument();
  });

  it("leaves counting a failed track's tries to what happened even when a file and its peer are known", () => {
    renderPanel({
      status: RequestStatus.enum.failed,
      source_peer: "peer-name",
      retry_count: 4,
      refused_retry_count: 3,
    });

    expect(obtained().getByText("peer-name")).toBeInTheDocument();
    expect(obtained().queryByText("Automatic retries")).not.toBeInTheDocument();
  });

  it("leaves the next try to what happened, so the history card never shows a time already gone", () => {
    renderPanel({
      status: RequestStatus.enum.failed,
      watch_enabled: true,
      next_retry_at: new Date(Date.now() - 86_400_000),
    });

    expect(history().queryByText("Next try")).not.toBeInTheDocument();
  });

  it("shows the file quality of what was imported", () => {
    copyState.file = file();
    renderPanel({
      status: RequestStatus.enum.complete,
      library_path: "Artist/Album/01.mp3",
      source_peer: "peer-name",
    });

    expect(obtained().getByText("MP3 · 256 kbps")).toBeInTheDocument();
    expect(obtained().getByText("peer-name")).toBeInTheDocument();
  });

  it("names the count it shows for an imported track as automatic retries, which is all that number counts", () => {
    renderPanel({
      status: RequestStatus.enum.complete,
      file_bitrate: 256,
      library_path: "Artist/Album/01.mp3",
      retry_count: 2,
      refused_retry_count: 3,
    });

    expect(obtained().getByText("Automatic retries")).toBeInTheDocument();
    expect(obtained().getByText("5")).toBeInTheDocument();
  });

  it("prefers the library path over the downloaded file and copies it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderPanel({
      status: RequestStatus.enum.complete,
      library_path: "Artist/Album/01.flac",
      downloaded_file: "/downloads/01.flac",
    });

    expect(obtained().getByText("Artist/Album/01.flac")).toBeInTheDocument();
    expect(obtained().queryByText("/downloads/01.flac")).not.toBeInTheDocument();
    await userEvent.click(obtained().getByRole("button", { name: "Copy path" }));

    expect(writeText).toHaveBeenCalledWith("Artist/Album/01.flac");
    expect(toastMock.success).toHaveBeenCalledWith("Path copied");
  });

  it("keeps the peer and the file path from someone who cannot manage the request", () => {
    copyState.file = file();
    renderPanel(
      {
        status: RequestStatus.enum.complete,
        source_peer: "peer-name",
        library_path: "Artist/Album/01.flac",
      },
      { showPrivateDetails: false }
    );

    expect(obtained().getByText("MP3 · 256 kbps")).toBeInTheDocument();
    expect(obtained().queryByText("peer-name")).not.toBeInTheDocument();
    expect(obtained().queryByText("Artist/Album/01.flac")).not.toBeInTheDocument();
    expect(obtained().queryByRole("button", { name: "Copy path" })).not.toBeInTheDocument();
  });

  it("reports a copy the browser refused", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
      configurable: true,
    });
    renderPanel({ status: RequestStatus.enum.complete, downloaded_file: "/downloads/01.flac" });

    await userEvent.click(obtained().getByRole("button", { name: "Copy path" }));

    expect(toastMock.error).toHaveBeenCalledWith("Could not copy the path");
  });
});
