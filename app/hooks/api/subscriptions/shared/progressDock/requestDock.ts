import { codedErrorOf } from "@modules/errors";
import { generateUuid } from "@utils/uuid";

import { REQUEST_DOCK_AUTO_DISMISS_MS } from "./constants";
import {
  autoDismiss,
  buildDockItems,
  correlateDockJob,
  discardPendingTerminal,
  dismissDockJob,
  findRunningRequestJobId,
  pendingTerminalRequestIds,
  runningRequestIds,
  seedDockJob,
  setDockJobStatus,
  stashPendingTerminal,
} from "./store";
import type { DockItem, DockJobStatus, InFlightRequest, RequestDockSnapshot } from "./types";

function requestDockItems(name: string, trackCount: number): DockItem[] {
  const total = Math.max(trackCount, 1);
  const seed = Array.from({ length: total }, (_, index) => ({
    key: `track-${index}`,
    name: index === 0 ? name : "",
  }));
  return buildDockItems(seed);
}

export function seedRequestDockJob(args: { name: string; trackCount: number }): string {
  const id = generateUuid();
  seedDockJob({
    id,
    kind: "request",
    items: requestDockItems(args.name, args.trackCount),
    status: "running",
  });
  return id;
}

export function correlateRequestDockJob(jobId: string, requestId: string): void {
  correlateDockJob(jobId, requestId);
}

export function settleRequestDockJob(jobId: string, status: DockJobStatus, withAutoDismiss: boolean): void {
  setDockJobStatus(jobId, status);
  if (withAutoDismiss) autoDismiss(jobId, REQUEST_DOCK_AUTO_DISMISS_MS);
}

export function failRequestDockJob(jobId: string, error: unknown, withAutoDismiss: boolean): void {
  setDockJobStatus(jobId, "failed", codedErrorOf(error));
  if (withAutoDismiss) autoDismiss(jobId, REQUEST_DOCK_AUTO_DISMISS_MS);
}

export function snapshotRequestDock(): RequestDockSnapshot {
  return { running: runningRequestIds(), settled: pendingTerminalRequestIds() };
}

export function reconcileRequestDock(before: RequestDockSnapshot, inFlight: ReadonlyArray<InFlightRequest>): void {
  const stillInFlight = new Set(inFlight.map((request) => request.playlistId));
  for (const requestId of before.running) {
    if (stillInFlight.has(requestId)) continue;
    const jobId = findRunningRequestJobId(requestId);
    if (jobId) dismissDockJob(jobId);
  }
  const settledBefore = new Set(before.settled);
  for (const request of inFlight) {
    if (findRunningRequestJobId(request.playlistId)) continue;
    if (settledBefore.has(request.playlistId)) discardPendingTerminal(request.playlistId);
    const jobId = seedRequestDockJob({ name: request.name, trackCount: request.totalTracks });
    correlateRequestDockJob(jobId, request.playlistId);
  }
}

export function settleRequestDockJobByRequestId(requestId: string, status: DockJobStatus): void {
  const jobId = findRunningRequestJobId(requestId);
  if (!jobId) {
    stashPendingTerminal(requestId, status);
    return;
  }
  setDockJobStatus(jobId, status);
}
