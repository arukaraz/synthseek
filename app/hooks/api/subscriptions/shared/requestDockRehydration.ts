import type { trpc } from "@utils/trpc";

import { reconcileRequestDock, snapshotRequestDock } from "./progressDock";

type Utils = ReturnType<typeof trpc.useUtils>;

let lastRun: Promise<void> = Promise.resolve();

async function askAndReconcile(utils: Utils): Promise<void> {
  const before = snapshotRequestDock();
  const inFlight = await utils.requests.getPopulatingPlaylists.fetch(undefined, { staleTime: 0 });
  reconcileRequestDock(before, inFlight);
}

export function rehydrateRequestDock(utils: Utils): Promise<void> {
  const run = lastRun.then(() => askAndReconcile(utils));
  lastRun = run.catch(() => undefined);
  return run;
}
