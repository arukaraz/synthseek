import { ContentType, ReclaimOutcome, type AppRouter, type TrackRequest } from "@api/__generated__/types";
import type { inferRouterOutputs } from "@trpc/server";
import type { ParseKeys } from "i18next";
import { toast } from "sonner";

import i18n from "@locale";
import { emitFriendlyToast, resolveCodedRefusal } from "@modules/errors";

export function requestLinkFor(albumExternalId: string): string {
  return `/requests?selected=${encodeURIComponent(albumExternalId)}`;
}

type ReclaimKind = "download" | "album" | "playlist";

type RequestsOutputs = inferRouterOutputs<AppRouter>["requests"];

export type RetryTracksResult = RequestsOutputs["retryTracks"];

type RetryAllFailedResult = RequestsOutputs["retryAllFailed"];

type RetryRefusal = NonNullable<RetryTracksResult["refusal"]>;

type RetrySkipReason = Exclude<RetryTracksResult["skipped"][number]["reason"], "quotaExceeded">;

const RETRY_SKIP_REASON_KEYS: Record<RetrySkipReason, ParseKeys<"mutations">> = {
  notFound: "requests.retrySkipNotFound",
  forbidden: "requests.retrySkipForbidden",
  notRetryable: "requests.retrySkipNotRetryable",
  retryError: "requests.retrySkipRetryError",
};

export type TrackBatchResult = RequestsOutputs["cancelTracks"];

export type TrackBatchKind = "cancel" | "prioritize";

type TrackBatchSkipReason = TrackBatchResult["skipped"][number]["reason"];

const TRACK_BATCH_SKIP_REASON_KEYS: Record<TrackBatchSkipReason, ParseKeys<"mutations">> = {
  notFound: "requests.retrySkipNotFound",
  forbidden: "requests.retrySkipForbidden",
  notApplicable: "requests.batchSkipNotApplicable",
  actionError: "requests.batchSkipActionError",
};

const TRACK_BATCH_DONE_KEYS: Record<TrackBatchKind, ParseKeys<"mutations">> = {
  cancel: "requests.tracksCancelled",
  prioritize: "requests.tracksPrioritized",
};

const TRACK_BATCH_NONE_KEYS: Record<TrackBatchKind, ParseKeys<"mutations">> = {
  cancel: "requests.tracksCancelAllSkipped",
  prioritize: "requests.tracksPrioritizeAllSkipped",
};

export type UpgradeTrackResult = inferRouterOutputs<AppRouter>["requests"]["upgradeTracks"]["results"][number];

type UpgradeSkipReason = Extract<UpgradeTrackResult, { outcome: "skipped" }>["reason"];

const UPGRADE_SKIP_REASON_KEYS: Record<UpgradeSkipReason, ParseKeys<"mutations">> = {
  notFound: "requests.upgradeSkipNotFound",
  forbidden: "requests.upgradeSkipForbidden",
  notComplete: "requests.upgradeSkipNotComplete",
  upgradesDisabled: "requests.upgradeSkipUpgradesDisabled",
  upgradeError: "requests.upgradeSkipUpgradeError",
  notInCatalog: "requests.upgradeSkipNotInCatalog",
};

const RECLAIM_KIND_KEYS: Record<
  ReclaimKind,
  "requests.reclaim.download" | "requests.reclaim.album" | "requests.reclaim.playlist"
> = {
  download: "requests.reclaim.download",
  album: "requests.reclaim.album",
  playlist: "requests.reclaim.playlist",
};

export type RequestTracksResult = inferRouterOutputs<AppRouter>["requests"]["requestTracks"];

export function notifyTracksRequested(result: RequestTracksResult, itemName: string) {
  if (result.pendingApproval) notifyPendingApproval(itemName);
  const started = result.created + result.requeued;
  if (started > 0 && !result.pendingApproval) {
    toast.success(i18n.t("mutations:requests.tracksRequested", { count: started }), { description: itemName });
  }
  if (started === 0 && result.failed === 0) {
    toast.info(i18n.t("mutations:requests.tracksAlreadyRequested"), { description: itemName });
  }
  if (result.failed > 0) {
    toast.error(i18n.t("mutations:requests.tracksNotRequested", { count: result.failed }), { description: itemName });
  }
}

export function isSingleTrackRequest(tracks: TrackRequest[]): boolean {
  if (tracks.length !== 1) return false;

  const track = tracks[0];
  return track.request_type === ContentType.enum.track;
}

export function notifyPendingApproval(itemName: string) {
  toast.info(i18n.t("mutations:requests.awaitingApprovalTitle"), {
    description: i18n.t("mutations:requests.awaitingApprovalDescription", { itemName }),
  });
}

export function notifyUpgradeOutcome(args: { outcome: ReclaimOutcome; itemName: string }) {
  const { outcome, itemName } = args;
  if (outcome === ReclaimOutcome.enum.requeued) {
    toast.success(i18n.t("mutations:requests.upgradeStartedTitle"), {
      description: i18n.t("mutations:requests.upgradeStartedDescription", { itemName }),
    });
    return;
  }
  if (outcome === ReclaimOutcome.enum.already_complete) {
    toast.info(i18n.t("mutations:requests.upgradeDisabledTitle"), {
      description: i18n.t("mutations:requests.upgradeDisabledDescription", { itemName }),
    });
    return;
  }
  notifyReclaimOutcome({ outcome, kind: "download", itemName });
}

function describeUpgradeSkip(reason: UpgradeSkipReason, count: number): string {
  return i18n.t(`mutations:${UPGRADE_SKIP_REASON_KEYS[reason]}`, { count });
}

export function summarizeSkipReasons<TReason extends string>(
  reasons: TReason[],
  describe: (reason: TReason, count: number) => string
): string {
  const counts = new Map<TReason, number>();
  for (const reason of reasons) {
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([reason, count]) => describe(reason, count))
    .join(" · ");
}

function notifyRetryStoppedByQuota(args: {
  refusal: RetryRefusal;
  retriedTitle: string | null;
  skippedLine: string | null;
}) {
  const quota = resolveCodedRefusal(args.refusal);
  const detail = (lead: string | undefined) => [lead, args.skippedLine].filter((part) => part != null).join(" ");
  if (args.retriedTitle === null) {
    emitFriendlyToast({ ...quota, description: detail(quota.description) || undefined });
    return;
  }
  toast.warning(args.retriedTitle, {
    description: detail(quota.description ?? quota.title),
    duration: quota.duration,
  });
}

export function notifyTrackBatch({ applied, skipped }: TrackBatchResult, kind: TrackBatchKind) {
  const skipSummary =
    skipped.length > 0
      ? summarizeSkipReasons(
          skipped.map(({ reason }) => reason),
          (reason, count) => i18n.t(`mutations:${TRACK_BATCH_SKIP_REASON_KEYS[reason]}`, { count })
        )
      : null;
  if (applied === 0) {
    toast.warning(i18n.t(`mutations:${TRACK_BATCH_NONE_KEYS[kind]}`), { description: skipSummary ?? undefined });
    return;
  }
  toast.success(i18n.t(`mutations:${TRACK_BATCH_DONE_KEYS[kind]}`, { count: applied }), {
    description: skipSummary
      ? i18n.t("mutations:requests.tracksRetrySkipped", { count: skipped.length, reasons: skipSummary })
      : undefined,
  });
}

export function notifyTracksRetried({ retried, skipped, refusal }: RetryTracksResult) {
  const reasons = skipped.flatMap(({ reason }) => (reason === "quotaExceeded" ? [] : [reason]));
  const skipSummary =
    reasons.length > 0
      ? summarizeSkipReasons(reasons, (reason, count) =>
          i18n.t(`mutations:${RETRY_SKIP_REASON_KEYS[reason]}`, { count })
        )
      : null;
  const skippedLine = skipSummary
    ? i18n.t("mutations:requests.tracksRetrySkipped", { count: reasons.length, reasons: skipSummary })
    : null;

  if (refusal) {
    notifyRetryStoppedByQuota({
      refusal,
      retriedTitle: retried > 0 ? i18n.t("mutations:requests.tracksRetriedUntilQuota", { count: retried }) : null,
      skippedLine,
    });
    return;
  }
  if (retried > 0) {
    toast.success(i18n.t("mutations:requests.tracksRetried", { count: retried }), {
      description: skippedLine ?? undefined,
    });
    return;
  }
  if (skipSummary) {
    toast.warning(i18n.t("mutations:requests.tracksRetryAllSkipped"), { description: skipSummary });
    return;
  }
  toast.info(i18n.t("mutations:requests.noFailedToRetry"));
}

export function notifyRequestsRetried({ retried, refusal }: RetryAllFailedResult) {
  if (refusal) {
    notifyRetryStoppedByQuota({
      refusal,
      retriedTitle: retried > 0 ? i18n.t("mutations:requests.retryingUntilQuota", { count: retried }) : null,
      skippedLine: null,
    });
    return;
  }
  if (retried > 0) {
    toast.success(i18n.t("mutations:requests.retrying", { count: retried }));
    return;
  }
  toast.info(i18n.t("mutations:requests.noFailedToRetry"));
}

export function notifyBulkUpgradeOutcome(results: UpgradeTrackResult[]) {
  const queued = results.filter((result) => result.outcome === "queued").length;
  const pending = results.filter((result) => result.outcome === "pendingApproval").length;
  const skipped = results.flatMap((result) => (result.outcome === "skipped" ? [result.reason] : []));

  if (queued === 0 && pending === 0) {
    if (skipped.length > 0 && skipped.every((reason) => reason === "upgradesDisabled")) {
      toast.info(i18n.t("mutations:requests.upgradeDisabledTitle"), {
        description: i18n.t("mutations:requests.upgradeDisabledBulkDescription", { count: skipped.length }),
      });
      return;
    }
    toast.warning(i18n.t("mutations:requests.tracksUpgradeAllSkipped"), {
      description: skipped.length > 0 ? summarizeSkipReasons(skipped, describeUpgradeSkip) : undefined,
    });
    return;
  }

  const details = [
    queued > 0 && pending > 0 ? i18n.t("mutations:requests.tracksUpgradePending", { count: pending }) : null,
    skipped.length > 0
      ? i18n.t("mutations:requests.tracksUpgradeSkipped", {
          count: skipped.length,
          reasons: summarizeSkipReasons(skipped, describeUpgradeSkip),
        })
      : null,
  ].filter((part) => part !== null);
  const description = details.length > 0 ? details.join(" · ") : undefined;

  if (queued === 0) {
    toast.info(i18n.t("mutations:requests.tracksUpgradeSentForApproval", { count: pending }), { description });
    return;
  }
  toast.success(i18n.t("mutations:requests.tracksUpgrading", { count: queued }), { description });
}

export function notifyBulkTrackLimit(max: number) {
  toast.warning(i18n.t("mutations:requests.bulkTracksTooManyTitle"), {
    description: i18n.t("mutations:requests.bulkTracksTooManyDescription", { max }),
  });
}

export function notifyReclaimOutcome(args: { outcome: ReclaimOutcome; kind: ReclaimKind; itemName: string }) {
  const { outcome, kind, itemName } = args;
  const noun = i18n.t(`mutations:${RECLAIM_KIND_KEYS[kind]}`);
  switch (outcome) {
    case ReclaimOutcome.enum.created:
      toast.success(i18n.t("mutations:requests.reclaim.startedTitle", { kind: noun }), {
        description: i18n.t("mutations:requests.reclaim.startedDescription", { itemName }),
      });
      return;
    case ReclaimOutcome.enum.already_complete:
      toast.info(i18n.t("mutations:requests.reclaim.alreadyCompleteTitle", { kind: noun }), { description: itemName });
      return;
    case ReclaimOutcome.enum.already_in_progress:
      toast.info(i18n.t("mutations:requests.reclaim.alreadyInProgressTitle", { kind: noun }), {
        description: itemName,
      });
      return;
    case ReclaimOutcome.enum.requeued:
      toast.success(i18n.t("mutations:requests.reclaim.requeuedTitle", { kind: noun }), {
        description: i18n.t("mutations:requests.reclaim.requeuedDescription", { itemName }),
      });
      return;
  }
}
