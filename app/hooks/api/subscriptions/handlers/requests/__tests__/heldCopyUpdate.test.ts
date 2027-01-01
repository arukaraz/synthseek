import { QueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { beforeEach, describe, expect, it } from "vitest";

import { SubscriptionEventType, type HeldCopy, type HeldCopyUpdatePayload } from "@api/__generated__/types";
import { trpc } from "@utils/trpc";

import { handleHeldCopyUpdate } from "../heldCopyUpdate";

function held(trackRequestId: string, overrides: Partial<HeldCopy> = {}): HeldCopy {
  return { userId: "ana", trackRequestId, source: "slskd", format: "mp3", bitrateKbps: 320, ...overrides };
}

function event(trackRequestId: string, copy: HeldCopy | null): HeldCopyUpdatePayload {
  return { eventType: SubscriptionEventType.HeldCopyUpdate, userId: "ana", trackRequestId, copy };
}

const queryKey = getQueryKey(trpc.requests.heldCopies, undefined, "query");
let queryClient: QueryClient;

const cached = () => queryClient.getQueryData<HeldCopy[]>(queryKey);

beforeEach(() => {
  queryClient = new QueryClient();
});

describe("handleHeldCopyUpdate", () => {
  it("adds the copy a track holds and replaces it with a better one, without touching another track's", () => {
    queryClient.setQueryData(queryKey, [held("other")]);

    handleHeldCopyUpdate(event("track-1", held("track-1")), queryClient);
    handleHeldCopyUpdate(event("track-1", held("track-1", { source: "archive", format: "ogg" })), queryClient);

    expect(cached()?.map(({ trackRequestId, source }) => [trackRequestId, source])).toEqual([
      ["other", "slskd"],
      ["track-1", "archive"],
    ]);
  });

  it("drops the copy once the track lets it go", () => {
    queryClient.setQueryData(queryKey, [held("other"), held("track-1")]);

    handleHeldCopyUpdate(event("track-1", null), queryClient);

    expect(cached()?.map(({ trackRequestId }) => trackRequestId)).toEqual(["other"]);
  });

  it("leaves the cache untouched when nothing was held, and never seeds an unloaded list", () => {
    const loaded = [held("other")];
    queryClient.setQueryData(queryKey, loaded);
    handleHeldCopyUpdate(event("track-1", null), queryClient);
    expect(cached()).toBe(loaded);

    queryClient.clear();
    handleHeldCopyUpdate(event("track-1", held("track-1")), queryClient);
    expect(cached()).toBeUndefined();
  });
});
