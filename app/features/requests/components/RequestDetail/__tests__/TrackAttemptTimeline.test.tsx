import { RequestStatus } from "@api/__generated__/types";
import { render, screen, userEvent, within } from "@test/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeRequestsTrack } from "../../../__tests__/factories";
import { TrackAttemptTimeline } from "../TrackAttemptTimeline";
import type { TrackAttempt } from "../types";

const attemptsState = vi.hoisted(() => {
  const state: { data: TrackAttempt[]; isError: boolean } = { data: [], isError: false };
  return state;
});

vi.mock("@hooks/api/queries/useTrackAttempts", () => ({
  useTrackAttempts: () => ({ isPending: false, isError: attemptsState.isError, data: attemptsState.data }),
}));

vi.mock("@hooks/api/queries/useRetryPolicy", () => ({
  useRetryPolicy: () => ({
    data: {
      enabled: true,
      maxAttempts: 8,
      refusedMaxAttempts: 6,
      retriedReasons: ["not_found", "p2p_failed", "source_unavailable", "source_refused"],
    },
  }),
}));

const DAY_MS = 24 * 60 * 60 * 1000;

function attempt(overrides: Partial<TrackAttempt> = {}): TrackAttempt {
  return {
    id: `att-${Math.random()}`,
    trigger: "sweep",
    counted: true,
    afterRefusal: false,
    retryNumber: 1,
    outcome: "failed",
    failureReason: "not_found",
    steps: [
      { source: "slskd", outcome: "not_found" },
      { source: "ytdlp", outcome: "not_found" },
    ],
    startedAt: new Date("2026-12-20T10:00:00Z"),
    finishedAt: new Date("2026-12-20T10:02:00Z"),
    ...overrides,
  };
}

function renderTimeline(overrides: Parameters<typeof makeRequestsTrack>[0] = {}) {
  render(
    <TrackAttemptTimeline
      track={makeRequestsTrack({
        status: RequestStatus.enum.failed,
        failure_reason: "not_found",
        watch_enabled: true,
        retry_count: 1,
        next_retry_at: new Date(Date.now() + 11 * DAY_MS),
        ...overrides,
      })}
    />
  );
}

const timeline = () => within(screen.getByRole("region", { name: "What happened" }));

beforeEach(() => {
  attemptsState.data = [];
  attemptsState.isError = false;
});

describe("TrackAttemptTimeline", () => {
  it("counts each retry against the limit it spent, and what is left against the refused limit", () => {
    attemptsState.data = [
      attempt({ id: "refused", failureReason: "source_refused", afterRefusal: true, retryNumber: 2 }),
      attempt({ id: "missing", failureReason: "source_refused", retryNumber: 5 }),
    ];

    renderTimeline({ failure_reason: "source_refused", retry_count: 5, refused_retry_count: 2 });

    expect(timeline().getByText(/Automatic retry · retry 2 of 6/)).toBeInTheDocument();
    expect(timeline().getByText(/Automatic retry · retry 5 of 8/)).toBeInTheDocument();
    expect(timeline().getByText("4 automatic retries left.")).toBeInTheDocument();
  });

  it("tells each attempt in plain words, with what it cost from the retry budget", () => {
    attemptsState.data = [attempt()];

    renderTimeline();

    expect(timeline().getByText("Not found")).toBeInTheDocument();
    expect(
      timeline().getByText("We looked on Soulseek and YouTube. Soulseek had nothing and YouTube had nothing.")
    ).toBeInTheDocument();
    expect(timeline().getByText(/Automatic retry · retry 1 of 8/)).toBeInTheDocument();
  });

  it("names a source once when the copy it had kept is the one that came through", () => {
    attemptsState.data = [
      attempt({
        outcome: "complete",
        failureReason: null,
        steps: [
          { source: "slskd", outcome: "wrong_format" },
          { source: "archive", outcome: "not_found" },
          { source: "slskd", outcome: "complete", fallback: true },
        ],
      }),
    ];

    renderTimeline({ status: RequestStatus.enum.complete, failure_reason: null });

    expect(timeline().getByText(/^We looked on Soulseek and the Internet Archive\. /)).toBeInTheDocument();
  });

  it("tells that one file went to review while the copy in reserve came through", () => {
    attemptsState.data = [
      attempt({
        outcome: "complete",
        failureReason: null,
        steps: [
          { source: "archive", outcome: "review" },
          { source: "slskd", outcome: "complete", fallback: true },
        ],
      }),
    ];

    renderTimeline({ status: RequestStatus.enum.complete, failure_reason: null });

    expect(timeline().getByText(/What the Internet Archive sent was kept for you to review/)).toBeInTheDocument();
  });

  it("names the source that was down and says the retry was not charged", () => {
    attemptsState.data = [
      attempt({
        counted: false,
        failureReason: "source_unavailable",
        steps: [{ source: "slskd", outcome: "source_unavailable" }],
      }),
    ];

    renderTimeline({ failure_reason: "source_unavailable" });

    expect(timeline().getByText("Soulseek wasn't available")).toBeInTheDocument();
    expect(timeline().getByText("We tried Soulseek. We couldn't reach Soulseek.")).toBeInTheDocument();
    expect(timeline().getByText(/didn't use up a retry/)).toBeInTheDocument();
    expect(timeline().getByText("Waiting for Soulseek to come back")).toBeInTheDocument();
  });

  it("shows the next try first with the retries left", () => {
    attemptsState.data = [attempt()];

    renderTimeline({ retry_count: 3 });

    expect(timeline().getByText(/^Next try in 11 days, on /)).toBeInTheDocument();
    expect(timeline().getByText("5 automatic retries left.")).toBeInTheDocument();
  });

  it("leaves a source the attempt skipped out of the sentence and labels a retry by hand", () => {
    attemptsState.data = [
      attempt({
        trigger: "manual",
        counted: false,
        outcome: "complete",
        failureReason: null,
        steps: [
          { source: "slskd", outcome: "skipped" },
          { source: "ytdlp", outcome: "complete" },
        ],
      }),
    ];

    renderTimeline({ status: RequestStatus.enum.complete, failure_reason: null });

    expect(timeline().getByText("Downloaded")).toBeInTheDocument();
    expect(timeline().getByText("We tried YouTube. It came through from YouTube.")).toBeInTheDocument();
    expect(timeline().getByText(/Manual retry$/)).toBeInTheDocument();
  });

  it("calls an attempt of a paused track paused, not running", () => {
    attemptsState.data = [attempt({ outcome: null, failureReason: null, steps: [], finishedAt: null })];

    renderTimeline({ status: RequestStatus.enum.paused, failure_reason: null });

    expect(timeline().getByText("Paused")).toBeInTheDocument();
    expect(timeline().queryByText("Trying now")).not.toBeInTheDocument();
  });

  it("shows four attempts and folds the earlier ones behind a button", async () => {
    const user = userEvent.setup();
    attemptsState.data = Array.from({ length: 6 }, (_, index) => attempt({ id: `att-${index}` }));

    renderTimeline();

    expect(timeline().getAllByText("Not found")).toHaveLength(4);
    await user.click(timeline().getByRole("button", { name: "Show 2 earlier" }));
    expect(timeline().getAllByText("Not found")).toHaveLength(6);
  });

  it("shows nothing for a track with no attempts and nothing ahead of it", () => {
    renderTimeline({ status: RequestStatus.enum.complete, failure_reason: null });

    expect(screen.queryByRole("region", { name: "What happened" })).not.toBeInTheDocument();
  });

  it("says so when the history cannot be loaded", () => {
    attemptsState.isError = true;

    renderTimeline();

    expect(timeline().getByText("Could not load what happened to this song.")).toBeInTheDocument();
  });
});
