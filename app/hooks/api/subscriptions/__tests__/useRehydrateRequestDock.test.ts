import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildDockItems,
  correlateDockJob,
  correlateRequestDockJob,
  findRunningRequestJobId,
  getDockJob,
  REQUEST_DOCK_ANSWER_TIMEOUT_MS,
  resetDockStore,
  seedDockJob,
  seedRequestDockJob,
  settleRequestDockJobByRequestId,
  useDockJobs,
  type InFlightRequest,
} from "../shared/progressDock";
import { rehydrateRequestDock } from "../shared/requestDockRehydration";
import { useRehydrateRequestDock } from "../useRehydrateRequestDock";

const server = vi.hoisted(() => {
  const state: {
    answer: (signal?: AbortSignal) => Promise<InFlightRequest[]>;
    fetch: ReturnType<typeof vi.fn>;
    utils: { client: { requests: { getPopulatingPlaylists: { query: ReturnType<typeof vi.fn> } } } };
  } = {
    answer: async () => [],
    fetch: vi.fn(),
    utils: { client: { requests: { getPopulatingPlaylists: { query: vi.fn() } } } },
  };
  state.fetch = vi.fn((_input?: unknown, options?: { signal?: AbortSignal }) => state.answer(options?.signal));
  state.utils = { client: { requests: { getPopulatingPlaylists: { query: state.fetch } } } };
  return state;
});

vi.mock("@utils/trpc", () => ({
  trpc: { useUtils: () => server.utils },
}));

function inFlight(...playlists: InFlightRequest[]): void {
  server.answer = async () => playlists;
}

function neverAnswered(signal?: AbortSignal): Promise<InFlightRequest[]> {
  return new Promise<InFlightRequest[]>((_resolve, reject) => {
    signal?.addEventListener("abort", () => reject(new Error("given up")), { once: true });
  });
}

function runningCard(requestId: string): string {
  const jobId = seedRequestDockJob({ name: requestId, trackCount: 3 });
  correlateRequestDockJob(jobId, requestId);
  return jobId;
}

async function rehydrated(): Promise<void> {
  renderHook(() => useRehydrateRequestDock());
  await waitFor(() => expect(server.fetch).toHaveBeenCalled());
  await Promise.resolve();
}

beforeEach(() => {
  resetDockStore();
  server.fetch.mockClear();
  server.answer = async () => [];
});

afterEach(() => {
  resetDockStore();
});

describe("useRehydrateRequestDock", () => {
  it("seeds a running request job per populating playlist and correlates it by playlistId", async () => {
    inFlight(
      { playlistId: "pl_a", name: "Road Trip", totalTracks: 12 },
      { playlistId: "pl_b", name: "Focus", totalTracks: 30 }
    );

    await rehydrated();

    await waitFor(() => expect(findRunningRequestJobId("pl_a")).not.toBeNull());
    expect(findRunningRequestJobId("pl_b")).not.toBeNull();
  });

  it("asks the server itself on every load instead of trusting a cached answer", async () => {
    await rehydrated();

    expect(server.fetch).toHaveBeenCalledTimes(1);
  });

  it("does not duplicate a card when a running request job already exists for that playlist", async () => {
    seedDockJob({
      id: "existing-job",
      kind: "request",
      items: buildDockItems([{ key: "track-0", name: "Road Trip" }]),
      status: "running",
    });
    correlateDockJob("existing-job", "pl_a");
    inFlight(
      { playlistId: "pl_a", name: "Road Trip", totalTracks: 12 },
      { playlistId: "pl_b", name: "Focus", totalTracks: 30 }
    );

    await rehydrated();

    await waitFor(() => expect(findRunningRequestJobId("pl_b")).not.toBeNull());
    expect(findRunningRequestJobId("pl_a")).toBe("existing-job");
    expect(findRunningRequestJobId("pl_b")).not.toBe("existing-job");
  });

  it("closes a running card whose playlist the server no longer lists as being filled", async () => {
    const missed = runningCard("pl_missed");
    const stillRunning = runningCard("pl_running");
    inFlight({ playlistId: "pl_running", name: "Focus", totalTracks: 30 });

    await rehydrated();

    await waitFor(() => expect(getDockJob(missed)).toBeNull());
    expect(findRunningRequestJobId("pl_running")).toBe(stillRunning);
  });

  it("keeps a card whose request was answered after the question left, since that answer cannot know it", async () => {
    let answerWith: (playlists: InFlightRequest[]) => void = () => undefined;
    server.answer = () =>
      new Promise<InFlightRequest[]>((resolve) => {
        answerWith = resolve;
      });

    const asked = rehydrateRequestDock(server.utils as never);
    await waitFor(() => expect(server.fetch).toHaveBeenCalled());
    const requestedMeanwhile = runningCard("pl_new");
    answerWith([]);
    await asked;

    expect(findRunningRequestJobId("pl_new")).toBe(requestedMeanwhile);
  });

  it("lets the newest of two overlapping questions decide, whichever answers last", async () => {
    const answers: Array<(playlists: InFlightRequest[]) => void> = [];
    server.answer = () =>
      new Promise<InFlightRequest[]>((resolve) => {
        answers.push(resolve);
      });

    const first = rehydrateRequestDock(server.utils as never);
    await waitFor(() => expect(answers).toHaveLength(1));
    const requestedMeanwhile = runningCard("pl_new");
    const second = rehydrateRequestDock(server.utils as never);
    await waitFor(() => expect(answers).toHaveLength(2));
    answers[1]([{ playlistId: "pl_new", name: "pl_new", totalTracks: 3 }]);
    await second;
    answers[0]([]);
    await first;

    expect(findRunningRequestJobId("pl_new")).toBe(requestedMeanwhile);
  });

  it("does not let a question that never answers hold back the next one", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const missed = runningCard("pl_missed");
      server.answer = neverAnswered;
      const hung = rehydrateRequestDock(server.utils as never).catch(() => undefined);
      inFlight();

      await rehydrateRequestDock(server.utils as never);

      expect(getDockJob(missed)).toBeNull();
      vi.advanceTimersByTime(REQUEST_DOCK_ANSWER_TIMEOUT_MS);
      await hung;
    } finally {
      vi.useRealTimers();
    }
  });

  it("applies an older answer that arrived when the newer question fails", async () => {
    const missed = runningCard("pl_missed");
    const answers: Array<{ resolve: (playlists: InFlightRequest[]) => void; reject: (error: Error) => void }> = [];
    server.answer = () =>
      new Promise<InFlightRequest[]>((resolve, reject) => {
        answers.push({ resolve, reject });
      });

    const first = rehydrateRequestDock(server.utils as never);
    const second = rehydrateRequestDock(server.utils as never).catch(() => undefined);
    await waitFor(() => expect(answers).toHaveLength(2));
    answers[0].resolve([]);
    await first;
    answers[1].reject(new Error("offline"));
    await second;

    expect(getDockJob(missed)).toBeNull();
  });

  it("gives up a question that never answers, so an end nothing can claim is no longer kept", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      server.answer = neverAnswered;
      const hung = rehydrateRequestDock(server.utils as never).catch(() => undefined);
      settleRequestDockJobByRequestId("pl_elsewhere", "complete");

      vi.advanceTimersByTime(REQUEST_DOCK_ANSWER_TIMEOUT_MS);
      await hung;
      const card = runningCard("pl_elsewhere");

      expect(getDockJob(card)?.status).toBe("running");
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps no end announced for a playlist no card of this tab could still claim", async () => {
    settleRequestDockJobByRequestId("pl_elsewhere", "complete");

    const card = runningCard("pl_elsewhere");

    expect(getDockJob(card)?.status).toBe("running");
  });

  it("hands the end announced before its request answered to the card that request seeded", async () => {
    const clicked = seedRequestDockJob({ name: "Just clicked", trackCount: 2 });
    settleRequestDockJobByRequestId("pl_fast", "complete");

    correlateRequestDockJob(clicked, "pl_fast");

    expect(getDockJob(clicked)?.status).toBe("complete");
  });

  it("does not hand a card it seeds an end that was announced before the question left", async () => {
    settleRequestDockJobByRequestId("pl_again", "failed");
    inFlight({ playlistId: "pl_again", name: "Asked again", totalTracks: 4 });

    await rehydrated();

    await waitFor(() => expect(findRunningRequestJobId("pl_again")).not.toBeNull());
  });

  it("hands a card it seeds the end that was announced while the question was in flight", async () => {
    let answerWith: (playlists: InFlightRequest[]) => void = () => undefined;
    server.answer = () =>
      new Promise<InFlightRequest[]>((resolve) => {
        answerWith = resolve;
      });
    const dock = renderHook(() => useDockJobs());

    const asked = rehydrateRequestDock(server.utils as never);
    await waitFor(() => expect(server.fetch).toHaveBeenCalled());
    settleRequestDockJobByRequestId("pl_ended", "complete");
    answerWith([{ playlistId: "pl_ended", name: "Ended meanwhile", totalTracks: 4 }]);
    await asked;

    await waitFor(() => expect(dock.result.current.map((job) => job.status)).toEqual(["complete"]));
    expect(findRunningRequestJobId("pl_ended")).toBeNull();
  });

  it("keeps a card no request id has been tied to yet", async () => {
    const pending = seedRequestDockJob({ name: "Just clicked", trackCount: 5 });

    await rehydrated();
    await Promise.resolve();

    expect(getDockJob(pending)?.status).toBe("running");
  });

  it("leaves the dock as it is when the server cannot be asked", async () => {
    const card = runningCard("pl_a");
    server.answer = async () => {
      throw new Error("offline");
    };

    await rehydrated();
    await Promise.resolve();

    expect(findRunningRequestJobId("pl_a")).toBe(card);
  });
});
