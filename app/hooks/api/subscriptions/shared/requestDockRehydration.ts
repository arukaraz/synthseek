import type { trpc } from "@utils/trpc";

import {
  awaitRequestDockAnswer,
  reconcileRequestDock,
  REQUEST_DOCK_ANSWER_TIMEOUT_MS,
  snapshotRequestDock,
} from "./progressDock";

type Utils = ReturnType<typeof trpc.useUtils>;

let askedQuestions = 0;
let appliedQuestion = 0;
let openQuestions = 0;

export async function rehydrateRequestDock(utils: Utils): Promise<void> {
  askedQuestions += 1;
  const question = askedQuestions;
  openQuestions += 1;
  awaitRequestDockAnswer(true);
  const before = snapshotRequestDock();
  const giveUp = new AbortController();
  const deadline = setTimeout(() => giveUp.abort(), REQUEST_DOCK_ANSWER_TIMEOUT_MS);
  try {
    const inFlight = await utils.client.requests.getPopulatingPlaylists.query(undefined, {
      signal: giveUp.signal,
      context: { skipBatch: true },
    });
    if (question > appliedQuestion) {
      appliedQuestion = question;
      reconcileRequestDock(before, inFlight);
    }
  } finally {
    clearTimeout(deadline);
    openQuestions -= 1;
    awaitRequestDockAnswer(openQuestions > 0);
  }
}
