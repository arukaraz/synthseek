import { RequestStatus, type ActiveRelease, type HeldCopy } from "@api/__generated__/types";
import { render, screen, userEvent } from "@test/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { makeRequestsTrack } from "../../../__tests__/factories";
import { TrackStatusCell } from "../TrackStatusCell";

const releaseState = vi.hoisted(() => ({ current: null as ActiveRelease | null, askedFor: [] as string[] }));

vi.mock("@hooks/api/queries/useActiveReleases", () => ({
  useTrackRelease: (trackId: string) => {
    releaseState.askedFor.push(trackId);
    return releaseState.current;
  },
}));

const heldState = vi.hoisted(() => ({ current: null as HeldCopy | null }));

vi.mock("@hooks/api/queries/useHeldCopy", () => ({ useHeldCopy: () => heldState.current }));

const auth = vi.hoisted(() => ({ isAdmin: false, open: vi.fn() }));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: auth.isAdmin, currentUser: { id: "user-1" } }),
}));

vi.mock("@hooks/ui/useImportReviewLauncher", () => ({
  openImportReview: auth.open,
}));

const publicConfig = vi.hoisted(() => ({
  enabled: true,
  maxAttempts: 12,
  refusedMaxAttempts: 6,
  retriedReasons: ["not_found", "p2p_failed", "source_unavailable", "source_refused"],
}));

vi.mock("@hooks/api/queries/useRetryPolicy", () => ({
  useRetryPolicy: () => ({ data: { ...publicConfig } }),
}));

const inTwoHours = () => new Date(Date.now() + 2 * 60 * 60 * 1000 + 5 * 60 * 1000);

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

beforeEach(() => {
  releaseState.current = null;
  releaseState.askedFor = [];
  publicConfig.enabled = true;
  publicConfig.maxAttempts = 12;
  publicConfig.retriedReasons = ["not_found", "p2p_failed", "source_unavailable", "source_refused"];
});

describe("TrackStatusCell, with the album its track is fetched with", () => {
  it("shows how far the album has got on the status line itself", () => {
    releaseState.current = release();

    render(<TrackStatusCell track={makeRequestsTrack({ id: "track-1", status: RequestStatus.enum.downloading })} />);

    expect(screen.getByText("Downloading")).toBeInTheDocument();
    expect(screen.getByText("62%")).toBeInTheDocument();
    expect(releaseState.askedFor).toContain("track-1");
  });

  it("calls a track waiting in its client's queue waiting rather than downloading, with no percentage", () => {
    releaseState.current = release({ state: "queued" });

    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.downloading })} />);

    expect(screen.getByText("Pending Download")).toBeInTheDocument();
    expect(screen.queryByText("Downloading")).not.toBeInTheDocument();
    expect(screen.queryByText(/%$/)).not.toBeInTheDocument();
  });

  it("keeps a track that already left the album phase on its own status, without the album's percentage", () => {
    releaseState.current = release();

    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.importing })} />);

    expect(screen.getByText("Importing")).toBeInTheDocument();
    expect(screen.queryByText("62%")).not.toBeInTheDocument();
  });
});

describe("TrackStatusCell, holding a copy in another format", () => {
  const copy: HeldCopy = {
    userId: "user-1",
    trackRequestId: "track-1",
    source: "torrent",
    format: "mp3",
    bitrateKbps: 320,
  };

  afterEach(() => {
    heldState.current = null;
  });

  it("explains inside the question mark what it holds while it keeps looking", async () => {
    heldState.current = copy;
    const user = userEvent.setup();
    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.searching, format: "flac" })} />);

    await user.click(screen.getByRole("button"));

    expect(
      screen.getByText("Torrent has it in MP3 320 kbps. We'll use that copy if no other source has FLAC.")
    ).toBeInTheDocument();
  });

  it("says nothing of it once the track moves on from searching", () => {
    heldState.current = copy;
    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.downloading, format: "flac" })} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("TrackStatusCell", () => {
  it("marks a prioritized queued track", () => {
    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.queued, priority: 6 })} />);

    expect(screen.getByText("Prioritized")).toBeInTheDocument();
  });

  it("marks nothing on a queued track without a priority", () => {
    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.queued, priority: 0 })} />);

    expect(screen.queryByText("Prioritized")).not.toBeInTheDocument();
  });

  it("keeps the retry schedule off the row, so the status stays on one line", () => {
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "not_found",
          watch_enabled: true,
          retry_count: 3,
          next_retry_at: inTwoHours(),
        })}
      />
    );

    expect(screen.queryByText(/Next try/)).not.toBeInTheDocument();
    expect(screen.queryByText(/automatic retries used/)).not.toBeInTheDocument();
  });

  it("puts when a watched track tries again and how many retries it used inside the question mark", async () => {
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "not_found",
          watch_enabled: true,
          retry_count: 3,
          next_retry_at: inTwoHours(),
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Not found" }));

    expect(await screen.findByText(/Next try in 2 hours, on/)).toBeInTheDocument();
    expect(screen.getByText(/3 of 12 automatic retries used\./)).toBeInTheDocument();
  });

  it("says a track whose retry time has passed is tried on the next run, not on a day already gone", async () => {
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "not_found",
          watch_enabled: true,
          retry_count: 3,
          next_retry_at: new Date(Date.now() - 86_400_000),
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Not found" }));

    expect(await screen.findByText(/Waiting its turn for the next try\./)).toBeInTheDocument();
    expect(screen.queryByText(/Next try in/)).not.toBeInTheDocument();
  });

  it("reads the retry budget from the setting rather than a fixed number", async () => {
    publicConfig.maxAttempts = 5;
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "not_found",
          watch_enabled: true,
          retry_count: 1,
          next_retry_at: inTwoHours(),
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Not found" }));

    expect(await screen.findByText(/1 of 5 automatic retries used\./)).toBeInTheDocument();
  });

  it("says a track waiting on a silent source is tried when it answers, without using a retry", async () => {
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "source_unavailable",
          watch_enabled: true,
          retry_count: 2,
          next_retry_at: inTwoHours(),
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Source unavailable" }));

    expect(await screen.findByText(/as soon as the source answers\. This won't use up a retry\./)).toBeInTheDocument();
    expect(screen.queryByText(/automatic retries used/)).not.toBeInTheDocument();
  });

  it("counts a refused track against its own limit and says an update can bring it forward", async () => {
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "source_refused",
          watch_enabled: true,
          retry_count: 4,
          refused_retry_count: 2,
          next_retry_at: inTwoHours(),
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Site refused" }));

    expect(await screen.findByText(/Next try in 2 hours, on .+, or sooner after an update\./)).toBeInTheDocument();
    expect(screen.getByText(/2 of 6 automatic retries used\./)).toBeInTheDocument();
    expect(screen.getByText("The site blocked the download.")).toBeInTheDocument();
  });

  it("says a refused track stopped after its own limit, not the general one", async () => {
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "source_refused",
          watch_enabled: false,
          retry_count: 0,
          refused_retry_count: 6,
          next_retry_at: null,
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Site refused" }));

    expect(await screen.findByText(/We stopped after 6 retries\./)).toBeInTheDocument();
  });

  it.each([
    { reason: "source_refused", label: "Site refused", used: { retry_count: 12, refused_retry_count: 1 }, said: 12 },
    { reason: "not_found", label: "Not found", used: { retry_count: 2, refused_retry_count: 6 }, said: 6 },
  ] as const)(
    "says a $reason track stopped when the other limit is the one that ran out",
    async ({ reason, label, used, said }) => {
      const user = userEvent.setup();
      render(
        <TrackStatusCell
          track={makeRequestsTrack({
            status: RequestStatus.enum.failed,
            failure_reason: reason,
            watch_enabled: false,
            next_retry_at: null,
            ...used,
          })}
        />
      );

      await user.click(screen.getByRole("button", { name: `More info: ${label}` }));

      expect(await screen.findByText(new RegExp(`We stopped after ${said} retries\\.`))).toBeInTheDocument();
    }
  );

  it("says the retries stopped once a track used them all", async () => {
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "not_found",
          watch_enabled: false,
          retry_count: 12,
          next_retry_at: null,
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Not found" }));

    expect(await screen.findByText(/We stopped after 12 retries\./)).toBeInTheDocument();
  });

  it("says nothing retries a track while the Wanted Sweep is off", async () => {
    publicConfig.enabled = false;
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "not_found",
          watch_enabled: true,
          retry_count: 1,
          next_retry_at: inTwoHours(),
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Not found" }));

    expect(await screen.findByText("Not being retried automatically.")).toBeInTheDocument();
    expect(screen.queryByText(/Next try/)).not.toBeInTheDocument();
  });

  it("says nothing retries a track whose reason the server does not retry", async () => {
    publicConfig.retriedReasons = ["p2p_failed"];
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({
          status: RequestStatus.enum.failed,
          failure_reason: "not_found",
          watch_enabled: true,
          retry_count: 1,
          next_retry_at: inTwoHours(),
        })}
      />
    );

    await user.click(screen.getByRole("button", { name: "More info: Not found" }));

    expect(await screen.findByText("Not being retried automatically.")).toBeInTheDocument();
  });
});

describe("TrackStatusCell, on a track that needs review", () => {
  beforeEach(() => {
    auth.isAdmin = true;
    auth.open.mockClear();
  });

  it("opens the import review at this track for an admin", async () => {
    const user = userEvent.setup();
    render(
      <TrackStatusCell
        track={makeRequestsTrack({ id: "track-9", title: "Lily", status: RequestStatus.enum.pending_import_review })}
      />
    );

    await user.click(screen.getByRole("button", { name: "Needs review: open the import review for Lily" }));

    expect(auth.open).toHaveBeenCalledWith("track-9");
  });

  it("keeps the status as plain text for someone who cannot review", () => {
    auth.isAdmin = false;
    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.pending_import_review })} />);

    expect(screen.getByText("Needs review")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /open the import review/ })).not.toBeInTheDocument();
  });

  it("offers no review button on a track in any other status", () => {
    render(<TrackStatusCell track={makeRequestsTrack({ status: RequestStatus.enum.failed })} />);

    expect(screen.queryByRole("button", { name: /open the import review/ })).not.toBeInTheDocument();
  });
});
