import { createTRPCClient } from "@trpc/client";
import type { AppRouter } from "@api/__generated__/types";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getTRPCClientConfig } from "@utils/trpc";

import { REQUEST_DOCK_ANSWER_TIMEOUT_MS, resetDockStore } from "../shared/progressDock";
import { rehydrateRequestDock } from "../shared/requestDockRehydration";

function serverThatNeverAnswers(_input: unknown, init?: RequestInit): Promise<Response> {
  return new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")), { once: true });
  });
}

beforeEach(() => {
  resetDockStore();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("fetch", vi.fn(serverThatNeverAnswers));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetDockStore();
});

describe("rehydrateRequestDock over the app's own links", () => {
  it("gives up its question although another query of the same tick shares no deadline", async () => {
    const client = createTRPCClient<AppRouter>(getTRPCClientConfig("tab"));
    void client.requests.getPopulatingPlaylists.query().catch(() => undefined);
    let gaveUp = false;
    const question = rehydrateRequestDock({ client } as never).catch(() => {
      gaveUp = true;
    });

    await vi.advanceTimersByTimeAsync(REQUEST_DOCK_ANSWER_TIMEOUT_MS);
    await vi.advanceTimersByTimeAsync(0);

    expect(gaveUp).toBe(true);
    await question;
  });
});
