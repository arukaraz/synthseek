import { expect, it, vi } from "vitest";

import { SubscriptionEventType } from "@api/__generated__/types";
import type { trpc } from "@utils/trpc";

import { handleAttemptUpdate } from "../attemptUpdate";

type Utils = ReturnType<typeof trpc.useUtils>;

it("reads the attempts and the file of that one track again", () => {
  const attempts = vi.fn();
  const file = vi.fn();
  const utils = {
    requests: { getTrackAttempts: { invalidate: attempts }, getTrackFile: { invalidate: file } },
  } as unknown as Utils;

  handleAttemptUpdate({ eventType: SubscriptionEventType.AttemptUpdate, userId: "ana", trackRequestId: "t1" }, utils);

  expect(attempts.mock.calls).toEqual([[{ trackId: "t1" }]]);
  expect(file.mock.calls).toEqual([[{ trackId: "t1" }]]);
});
