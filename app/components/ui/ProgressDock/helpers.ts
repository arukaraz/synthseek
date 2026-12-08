import type { ParseKeys, TFunction } from "i18next";
import { CheckCircle, XCircle, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

import type {
  DockItemResult,
  DockItemState,
  DockJob,
  DockJobKind,
  DockJobStatus,
  LibraryImportFailureReason,
} from "@hooks/api/subscriptions";

import type { LibrarySourceProvider } from "@hooks/api/queries/library-source/types";
import { countDockItems } from "@hooks/api/subscriptions";
import { resolveByCode, type CodedError } from "@modules/errors";
import { requestLinkFor } from "@utils/request-helpers";

import { REQUEST_LONG_RUN_TRACK_THRESHOLD } from "./constants";
import type {
  DockCardModel,
  DockCardSummary,
  DockControls,
  DockCounts,
  DockPresentation,
  DockSubtitle,
  DockSummary,
} from "./types";

type AppShellKey = ParseKeys<"appShell">;

export function selectActiveJob(jobs: ReadonlyArray<DockJob>): DockJob | null {
  if (jobs.length === 0) return null;
  return jobs.reduce((latest, job) => (job.updatedAt >= latest.updatedAt ? job : latest));
}

export function orderDockJobs(jobs: ReadonlyArray<DockJob>): DockJob[] {
  return [...jobs].sort((a, b) => b.updatedAt - a.updatedAt);
}

export function ringStyle(ratio: number): CSSProperties {
  const filled = Math.round(ratio * 360);
  return { "--dock-ring-fill": `${filled}deg` } as CSSProperties;
}

const TITLE_KEYS: Record<DockJobKind, Record<DockJobStatus, AppShellKey>> = {
  "playlist-sync": {
    running: "progressDock.title.playlistSyncRunning",
    complete: "progressDock.title.playlistSyncDone",
    partial: "progressDock.title.playlistSyncDone",
    failed: "progressDock.title.playlistSyncDone",
  },
  "library-import": {
    running: "progressDock.title.libraryImportRunning",
    complete: "progressDock.title.libraryImportDone",
    partial: "progressDock.title.libraryImportDone",
    failed: "progressDock.title.libraryImportDone",
  },
  "link-import": {
    running: "progressDock.title.linkImportRunning",
    complete: "progressDock.title.linkImportDone",
    partial: "progressDock.title.linkImportDone",
    failed: "progressDock.title.linkImportFailed",
  },
  "file-import": {
    running: "progressDock.title.fileImportRunning",
    complete: "progressDock.title.fileImportDone",
    partial: "progressDock.title.fileImportDone",
    failed: "progressDock.title.fileImportDone",
  },
  "drop-import": {
    running: "progressDock.title.dropImportRunning",
    complete: "progressDock.title.dropImportDone",
    partial: "progressDock.title.dropImportPartial",
    failed: "progressDock.title.dropImportFailed",
  },
  request: {
    running: "progressDock.title.queueing",
    complete: "progressDock.title.queued",
    partial: "progressDock.title.queued",
    failed: "progressDock.title.queueFailed",
  },
  "review-approve": {
    running: "progressDock.title.reviewApproveRunning",
    complete: "progressDock.title.reviewApproveDone",
    partial: "progressDock.title.reviewApproveDone",
    failed: "progressDock.title.reviewApproveDone",
  },
};

export function titleKey(kind: DockJobKind, status: DockJobStatus): AppShellKey {
  return TITLE_KEYS[kind][status];
}

interface KindBehaviour {
  summary: DockSummary;
  toggle: boolean;
  closeWhileRunning: boolean;
  open: boolean;
}

const KIND_BEHAVIOUR: Record<DockJobKind, KindBehaviour> = {
  "playlist-sync": { summary: "counts", toggle: true, closeWhileRunning: true, open: false },
  "library-import": { summary: "counts", toggle: true, closeWhileRunning: true, open: false },
  "link-import": { summary: "playlist", toggle: false, closeWhileRunning: true, open: false },
  "file-import": { summary: "counts", toggle: true, closeWhileRunning: true, open: false },
  "drop-import": { summary: "files", toggle: false, closeWhileRunning: false, open: true },
  request: { summary: "request", toggle: false, closeWhileRunning: false, open: false },
  "review-approve": { summary: "counts", toggle: true, closeWhileRunning: false, open: false },
};

const RING_SUMMARIES: ReadonlySet<DockSummary> = new Set(["counts", "files"]);

export function presentationFor(
  kind: DockJobKind,
  status: DockJobStatus,
  ratio: number,
  percent: number
): DockPresentation {
  if (RING_SUMMARIES.has(KIND_BEHAVIOUR[kind].summary)) return { indicator: "ring", ratio, percent };
  if (status === "running") return { indicator: "spinner" };
  return { indicator: "status-icon", status };
}

export function controlsFor(kind: DockJobKind, status: DockJobStatus): DockControls {
  const behaviour = KIND_BEHAVIOUR[kind];
  return {
    toggle: behaviour.toggle,
    close: status !== "running" || behaviour.closeWhileRunning,
    open: behaviour.open,
  };
}

export function statusIconGlyph(status: DockJobStatus): LucideIcon {
  return status === "failed" ? XCircle : CheckCircle;
}

const ITEM_STATE_KEYS: Record<DockItemState, AppShellKey> = {
  pending: "progressDock.itemState.pending",
  importing: "progressDock.itemState.importing",
  done: "progressDock.itemState.done",
  failed: "progressDock.itemState.failed",
  skipped: "progressDock.itemState.skipped",
  waiting: "progressDock.itemState.waiting",
  ready: "progressDock.itemState.ready",
};

export function itemStateKey(state: DockItemState): AppShellKey {
  return ITEM_STATE_KEYS[state];
}

const FAILURE_REASON_KEYS: Record<LibraryImportFailureReason, AppShellKey> = {
  notInLibrary: "progressDock.failureReason.notInLibrary",
  noMatchableTracks: "progressDock.failureReason.noMatchableTracks",
  sourceHasNoTracks: "progressDock.failureReason.sourceHasNoTracks",
  quotaExceeded: "progressDock.failureReason.quotaExceeded",
  importError: "progressDock.failureReason.importError",
  contentsWithheld: "progressDock.failureReason.contentsWithheld",
};

export function failureReasonKey(reason: LibraryImportFailureReason | undefined): AppShellKey {
  const key = reason ? FAILURE_REASON_KEYS[reason] : undefined;
  return key ?? "progressDock.itemState.failed";
}

const PROVIDER_LABEL_KEYS = {
  spotify: "progressDock.provider.spotify",
  youtube: "progressDock.provider.youtube",
  plex: "progressDock.provider.plex",
  navidrome: "progressDock.provider.navidrome",
  jellyfin: "progressDock.provider.jellyfin",
} satisfies Record<LibrarySourceProvider, AppShellKey>;

const PROVIDER_LABELS = new Map<string, AppShellKey>(Object.entries(PROVIDER_LABEL_KEYS));

export function providerLabelKey(provider: string | undefined): AppShellKey {
  const key = provider ? PROVIDER_LABELS.get(provider) : undefined;
  return key ?? "progressDock.provider.generic";
}

export function clampRatio(value: number, max: number): number {
  if (max <= 0) return 0;
  const ratio = value / max;
  if (ratio < 0) return 0;
  if (ratio > 1) return 1;
  return ratio;
}

function currentItemName(job: DockJob): string {
  const active = job.items.find((item) => item.state === "importing");
  if (active && active.name) return active.name;
  const pending = job.items.find((item) => item.state === "pending");
  return pending?.name ?? "";
}

export function dockJobName(job: DockJob): string {
  switch (KIND_BEHAVIOUR[job.kind].summary) {
    case "playlist":
      return job.items[0]?.name ?? "";
    case "counts":
    case "request":
    case "files":
      return currentItemName(job);
  }
}

function plainSubtitle(rest: string, accentTone: DockSubtitle["accentTone"] = "sync"): DockSubtitle {
  return { accent: "", accentTone, rest };
}

function linkImportResultLine(result: DockItemResult, t: TFunction<"appShell">): string {
  const parts: string[] = [];
  if (result.queued > 0) parts.push(t("progressDock.subtitle.songsDownloading", { count: result.queued }));
  if (result.ready > 0) parts.push(t("progressDock.subtitle.songsInLibrary", { count: result.ready }));
  if (result.notFound > 0) parts.push(t("progressDock.subtitle.songsNotFound", { count: result.notFound }));
  return parts.join(" · ");
}

export function buildLinkImportSubtitle(job: DockJob, t: TFunction<"appShell">): DockSubtitle {
  const item = job.items[0];
  if (!item) return plainSubtitle("");
  if (item.state === "failed") return plainSubtitle(t(failureReasonKey(item.reason)), "error");
  if (item.state === "skipped") return plainSubtitle(t("progressDock.itemSkippedReason"));
  if (item.result) return plainSubtitle(linkImportResultLine(item.result, t));
  if (item.tracks) {
    return plainSubtitle(
      t("progressDock.subtitle.findingSongs", { processed: item.tracks.processed, total: item.tracks.total })
    );
  }
  return plainSubtitle(t(itemStateKey("importing")));
}

export function linkImportProgress(job: DockJob): number | null {
  if (job.status !== "running") return null;
  const tracks = job.items[0]?.tracks;
  return tracks ? clampRatio(tracks.processed, tracks.total) * 100 : 0;
}

export function linkImportTarget(job: DockJob): string | null {
  if (job.status === "running") return null;
  const result = job.items[0]?.result;
  return result ? requestLinkFor(result.externalId) : null;
}

export function buildRequestSubtitle(
  status: DockJobStatus,
  trackCount: number,
  t: TFunction<"appShell">,
  failure: CodedError | null = null
): DockSubtitle {
  switch (status) {
    case "running": {
      const rest =
        trackCount > REQUEST_LONG_RUN_TRACK_THRESHOLD
          ? t("progressDock.subtitle.processingTracksLong", { count: trackCount })
          : t("progressDock.subtitle.processingTracks", { count: trackCount });
      return { accent: "", accentTone: "sync", rest };
    }
    case "complete":
      return {
        accent: "",
        accentTone: "sync",
        rest: t("progressDock.subtitle.requestComplete", { count: trackCount }),
      };
    case "partial":
      return { accent: "", accentTone: "sync", rest: t("progressDock.subtitle.requestPartial") };
    case "failed":
      return {
        accent: "",
        accentTone: "error",
        rest: failure
          ? resolveByCode(failure.appCode, failure.appParams).title
          : t("progressDock.subtitle.requestFailed"),
      };
  }
}

export function buildSubtitle(counts: DockCounts, isTerminal: boolean, t: TFunction<"appShell">): DockSubtitle {
  if (counts.failed > 0) {
    return { accent: String(counts.failed), accentTone: "error", rest: t("progressDock.subtitle.failed") };
  }
  if (isTerminal && counts.skipped > 0) {
    return {
      accent: String(counts.done),
      accentTone: "sync",
      rest: t("progressDock.subtitle.skippedBreakdown", { skipped: counts.skipped }),
    };
  }
  return {
    accent: String(counts.done),
    accentTone: "sync",
    rest: t("progressDock.subtitle.ofTotal", { total: counts.total }),
  };
}

export function buildFilesSubtitle(counts: DockCounts, isTerminal: boolean, t: TFunction<"appShell">): DockSubtitle {
  if (!isTerminal) {
    const checked = counts.done + counts.skipped + counts.waiting + counts.ready + counts.failed;
    return plainSubtitle(t("progressDock.subtitle.filesChecked", { done: checked, total: counts.total }));
  }
  const parts: string[] = [];
  if (counts.ready > 0) parts.push(t("progressDock.subtitle.filesReady", { count: counts.ready }));
  if (counts.done > 0 || counts.ready === 0) parts.push(t("progressDock.subtitle.filesDone", { count: counts.done }));
  if (counts.skipped > 0) parts.push(t("progressDock.subtitle.filesHeld", { count: counts.skipped }));
  if (counts.waiting > 0) parts.push(t("progressDock.subtitle.filesNeedYou", { count: counts.waiting }));
  if (counts.failed > 0) parts.push(t("progressDock.subtitle.filesFailed", { count: counts.failed }));
  return plainSubtitle(parts.join(" · "), counts.failed > 0 ? "error" : "sync");
}

function summarizeDockJob(job: DockJob, counts: DockCounts, t: TFunction<"appShell">): DockCardSummary {
  const isTerminal = job.status !== "running";
  switch (KIND_BEHAVIOUR[job.kind].summary) {
    case "files": {
      const subtitle = buildFilesSubtitle(counts, isTerminal, t);
      return { subtitle, wrapSubtitle: true, mobileMeta: subtitle.rest, progress: null, target: null };
    }
    case "counts":
      return {
        subtitle: buildSubtitle(counts, isTerminal, t),
        wrapSubtitle: false,
        mobileMeta: t("progressDock.mobileMeta", {
          done: counts.done,
          total: counts.total,
          current: currentItemName(job),
        }),
        progress: null,
        target: null,
      };
    case "request": {
      const subtitle = buildRequestSubtitle(job.status, counts.total, t, job.failure);
      return { subtitle, wrapSubtitle: !isTerminal, mobileMeta: subtitle.rest, progress: null, target: null };
    }
    case "playlist": {
      const subtitle = buildLinkImportSubtitle(job, t);
      return {
        subtitle,
        wrapSubtitle: true,
        mobileMeta: subtitle.rest,
        progress: linkImportProgress(job),
        target: linkImportTarget(job),
      };
    }
  }
}

export function deriveDockCardModel(job: DockJob, t: TFunction<"appShell">): DockCardModel {
  const counts = countDockItems(job.items);
  const resolved = counts.done + counts.skipped + counts.waiting + counts.ready + counts.failed;
  const ratio = clampRatio(resolved, counts.total);
  const percent = Math.round(ratio * 100);
  const title = t(titleKey(job.kind, job.status), {
    provider: t(providerLabelKey(job.provider)),
    name: dockJobName(job),
  });
  return {
    counts,
    presentation: presentationFor(job.kind, job.status, ratio, percent),
    controls: controlsFor(job.kind, job.status),
    title,
    ...summarizeDockJob(job, counts, t),
  };
}
