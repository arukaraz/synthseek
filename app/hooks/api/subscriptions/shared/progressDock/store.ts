import { useSyncExternalStore } from "react";

import type { CodedError } from "@modules/errors";

import { countDockItems, deriveTerminalStatus } from "./helpers";
import type {
  DockItem,
  DockItemDetail,
  DockItemState,
  DockJob,
  DockJobStatus,
  LibraryImportFailureReason,
} from "./types";

const jobs = new Map<string, DockJob>();
const dismissed = new Set<string>();
const listeners = new Set<() => void>();
const dismissTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingTerminalByRequestId = new Map<string, DockJobStatus>();

let snapshot: DockJob[] = [];
let awaitingAnswer = false;

function hasUncorrelatedRequestJob(): boolean {
  for (const job of jobs.values()) {
    if (job.kind === "request" && job.status === "running" && job.requestId === undefined) return true;
  }
  return false;
}

function canClaimTerminal(): boolean {
  return awaitingAnswer || hasUncorrelatedRequestJob();
}

function dropUnclaimableTerminals(): void {
  if (!canClaimTerminal()) pendingTerminalByRequestId.clear();
}

function publish(): void {
  snapshot = Array.from(jobs.values()).sort((a, b) => a.updatedAt - b.updatedAt);
  dropUnclaimableTerminals();
  listeners.forEach((listener) => listener());
}

export function awaitRequestDockAnswer(awaiting: boolean): void {
  awaitingAnswer = awaiting;
  dropUnclaimableTerminals();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): DockJob[] {
  return snapshot;
}

function clearDismissTimer(jobId: string): void {
  const handle = dismissTimers.get(jobId);
  if (handle === undefined) return;
  clearTimeout(handle);
  dismissTimers.delete(jobId);
}

export function seedDockJob(job: Omit<DockJob, "updatedAt">): void {
  for (const [existingId, existingJob] of jobs) {
    if (existingJob.status !== "running") jobs.delete(existingId);
  }
  clearDismissTimer(job.id);
  dismissed.delete(job.id);
  if (job.requestId !== undefined) pendingTerminalByRequestId.delete(job.requestId);
  jobs.set(job.id, { ...job, updatedAt: Date.now() });
  publish();
}

export function stashPendingTerminal(requestId: string, status: DockJobStatus): void {
  if (!canClaimTerminal()) return;
  pendingTerminalByRequestId.set(requestId, status);
}

export function pendingTerminalRequestIds(): string[] {
  return [...pendingTerminalByRequestId.keys()];
}

export function discardPendingTerminal(requestId: string): void {
  pendingTerminalByRequestId.delete(requestId);
}

export function correlateDockJob(jobId: string, requestId: string): void {
  const job = jobs.get(jobId);
  if (!job) return;
  const pending = pendingTerminalByRequestId.get(requestId);
  pendingTerminalByRequestId.delete(requestId);
  jobs.set(jobId, { ...job, requestId, updatedAt: Date.now() });
  publish();
  if (pending !== undefined) setDockJobStatus(jobId, pending);
}

export function findRunningRequestJobId(requestId: string): string | null {
  for (const job of jobs.values()) {
    if (job.kind === "request" && job.status === "running" && job.requestId === requestId) return job.id;
  }
  return null;
}

export function runningRequestIds(): string[] {
  const requestIds: string[] = [];
  for (const job of jobs.values()) {
    if (job.kind === "request" && job.status === "running" && job.requestId !== undefined) {
      requestIds.push(job.requestId);
    }
  }
  return requestIds;
}

export function autoDismiss(jobId: string, ms: number): void {
  clearDismissTimer(jobId);
  const handle = setTimeout(() => {
    dismissTimers.delete(jobId);
    dismissDockJob(jobId);
  }, ms);
  dismissTimers.set(jobId, handle);
}

export function markDockItem(
  jobId: string,
  key: string,
  state: DockItemState,
  reason?: LibraryImportFailureReason,
  detail: DockItemDetail = {}
): void {
  if (dismissed.has(jobId)) return;
  const job = jobs.get(jobId);
  if (!job) return;
  const items = job.items.map((item) =>
    item.key === key
      ? { ...item, state, reason, tracks: detail.tracks ?? item.tracks, result: detail.result ?? item.result }
      : item
  );
  jobs.set(jobId, { ...job, items, updatedAt: Date.now() });
  publish();
}

export function setDockJobStatus(jobId: string, status: DockJobStatus, failure: CodedError | null = null): void {
  if (dismissed.has(jobId)) return;
  const job = jobs.get(jobId);
  if (!job) return;
  jobs.set(jobId, { ...job, status, failure, updatedAt: Date.now() });
  publish();
}

export function finalizeDockJob(jobId: string): void {
  if (dismissed.has(jobId)) return;
  const job = jobs.get(jobId);
  if (!job) return;
  const counts = countDockItems(job.items);
  setDockJobStatus(
    jobId,
    deriveTerminalStatus(counts.done + counts.skipped + counts.waiting + counts.ready, counts.failed)
  );
}

export function dismissDockJob(jobId: string): void {
  clearDismissTimer(jobId);
  const job = jobs.get(jobId);
  if (job?.requestId !== undefined) pendingTerminalByRequestId.delete(job.requestId);
  dismissed.add(jobId);
  if (jobs.delete(jobId)) publish();
}

export function isDockJobDismissed(jobId: string): boolean {
  return dismissed.has(jobId);
}

export function hasDockJob(jobId: string): boolean {
  return jobs.has(jobId);
}

export function isDockJobRunning(jobId: string): boolean {
  return jobs.get(jobId)?.status === "running";
}

export function getDockJob(jobId: string): DockJob | null {
  return jobs.get(jobId) ?? null;
}

export function cancelAutoDismiss(jobId: string): void {
  clearDismissTimer(jobId);
}

export function appendDockItems(jobId: string, seed: ReadonlyArray<Omit<DockItem, "state">>): void {
  if (dismissed.has(jobId)) return;
  const job = jobs.get(jobId);
  if (!job) return;
  const known = new Set(job.items.map((item) => item.key));
  const added = buildDockItems(seed.filter((item) => !known.has(item.key)));
  if (added.length === 0) return;
  jobs.set(jobId, { ...job, items: [...job.items, ...added], updatedAt: Date.now() });
  publish();
}

export function putDockJob(job: Omit<DockJob, "updatedAt">): void {
  if (dismissed.has(job.id)) return;
  jobs.set(job.id, { ...job, updatedAt: jobs.get(job.id)?.updatedAt ?? Date.now() });
  publish();
}

export function removeDockJob(jobId: string): void {
  clearDismissTimer(jobId);
  if (jobs.delete(jobId)) publish();
}

export function forgetDockJobDismissal(jobId: string): void {
  dismissed.delete(jobId);
}

let openRequest: string | null = null;
const openListeners = new Set<() => void>();

function subscribeOpenRequest(listener: () => void): () => void {
  openListeners.add(listener);
  return () => {
    openListeners.delete(listener);
  };
}

function getOpenRequest(): string | null {
  return openRequest;
}

export function requestDockJobOpen(jobId: string): void {
  openRequest = jobId;
  openListeners.forEach((listener) => listener());
}

export function clearDockJobOpenRequest(): void {
  if (openRequest === null) return;
  openRequest = null;
  openListeners.forEach((listener) => listener());
}

export function useDockJobOpenRequest(): string | null {
  return useSyncExternalStore(subscribeOpenRequest, getOpenRequest, () => null);
}

export function resetDockStore(): void {
  for (const handle of dismissTimers.values()) clearTimeout(handle);
  dismissTimers.clear();
  jobs.clear();
  dismissed.clear();
  pendingTerminalByRequestId.clear();
  awaitingAnswer = false;
  openRequest = null;
  publish();
}

export function buildDockItems(seed: ReadonlyArray<Omit<DockItem, "state">>): DockItem[] {
  return seed.map((item) => ({ ...item, state: "pending" }));
}

export function useDockJobs(): DockJob[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
