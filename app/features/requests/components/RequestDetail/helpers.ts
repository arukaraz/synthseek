import {
  ContentType,
  FailureReason,
  RequestStatus,
  type ActiveRelease,
  type LinkedTrack,
  type RequestContainerType,
  type RequestListItem,
  type TrackRequest,
} from "@api/__generated__/types";
import { albumTarget, playlistLibraryTarget, type DetailTarget } from "@features/content-detail";
import { otherArtistNameIds, sameNameEditionIds } from "@utils/editions";
import { formatConjunction, titleCase } from "@utils/formatters";
import { isCancellableStatus, isReimportableFailure } from "@utils/status-helpers";

import { compareByStatus } from "../../helpers";
import {
  BULK_ACTION_ORDER,
  HZ_PER_KHZ,
  TRACK_ACTION_META,
  TRACK_GROUP_BY_STATUS,
  TRACK_GROUP_ORDER,
  TRACK_SORT_KEYS,
} from "./consts";
import type {
  AttemptBudget,
  AttemptFuture,
  AttemptHead,
  BulkActionCounts,
  DetailRows,
  RetryNote,
  TrackAttempt,
  TrackAttemptStep,
  VisibleAttemptStep,
  RetryPolicy,
  LinkedHome,
  ReleaseFigureFormat,
  TrackAction,
  TrackActionId,
  TrackActionPermissions,
  TrackFile,
  TrackFileLabels,
  TrackGroup,
  TrackGroupCounts,
  TrackProvenance,
  TrackSort,
  TrackSortKey,
} from "./types";

export function trackGroupOf(track: TrackRequest): TrackGroup {
  return TRACK_GROUP_BY_STATUS[track.status];
}

export function countTrackGroups(tracks: TrackRequest[]): TrackGroupCounts {
  const counts: TrackGroupCounts = { done: 0, active: 0, review: 0, failed: 0, cancelled: 0 };
  for (const track of tracks) counts[trackGroupOf(track)] += 1;
  return counts;
}

export function presentTrackGroups(counts: TrackGroupCounts): TrackGroup[] {
  return TRACK_GROUP_ORDER.filter((group) => counts[group] > 0);
}

export function toTrackSortKey(field: string): TrackSortKey | null {
  return TRACK_SORT_KEYS.find((key) => key === field) ?? null;
}

export function nextTrackSort(current: TrackSort | null, key: TrackSortKey): TrackSort | null {
  if (current === null || current.key !== key) return { key, direction: "asc" };
  if (current.direction === "asc") return { key, direction: "desc" };
  return null;
}

export function hasMultipleDiscs(tracks: TrackRequest[]): boolean {
  return new Set(tracks.map((track) => track.disc_number)).size > 1;
}

export function trackNumberLabel(track: TrackRequest, position: number, isAlbum: boolean, discPrefix: boolean): string {
  if (!isAlbum) return String(position);
  return discPrefix ? `${track.disc_number}.${track.track_number}` : String(track.track_number);
}

function compareText(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: "base" });
}

function nextRetryTime(track: TrackRequest): number {
  return track.next_retry_at ? new Date(track.next_retry_at).getTime() : Number.MAX_SAFE_INTEGER;
}

function sortValueMissing(track: TrackRequest, key: TrackSortKey): boolean {
  if (key === "source") return track.acquisition_source === null;
  if (key === "completed") return track.completed_at === null;
  return false;
}

function compareTracksBy(a: TrackRequest, b: TrackRequest, key: TrackSortKey, positions: Map<string, number>): number {
  switch (key) {
    case "number":
      return (positions.get(a.id) ?? 0) - (positions.get(b.id) ?? 0);
    case "title":
      return compareText(a.title, b.title);
    case "artist":
      return compareText(a.credited_artist, b.credited_artist);
    case "status":
      return (
        compareByStatus(a.status, b.status) ||
        compareText(a.failure_reason ?? "", b.failure_reason ?? "") ||
        nextRetryTime(a) - nextRetryTime(b)
      );
    case "source":
      return compareText(a.acquisition_source ?? "", b.acquisition_source ?? "");
    case "completed":
      return new Date(a.completed_at ?? 0).getTime() - new Date(b.completed_at ?? 0).getTime();
  }
}

export function detailRows(
  own: TrackRequest[],
  linked: LinkedTrack[],
  container: { id: string; name: string; credited_artist: string } | null
): DetailRows {
  const editions = [...(container === null ? [] : [container]), ...linked.map((track) => track.home_album)].map(
    (album) => ({ id: album.id, artist: album.credited_artist, name: album.name })
  );
  const shared = sameNameEditionIds(editions);
  const otherArtist = otherArtistNameIds(editions);
  const homes = new Map<string, LinkedHome>();
  const borrowed = linked.map(({ home_album, ...track }) => {
    homes.set(track.id, {
      id: home_album.id,
      name: home_album.name,
      artist: otherArtist.has(home_album.id) ? home_album.credited_artist : null,
      songs: shared.has(home_album.id) ? home_album.total_tracks : null,
    });
    return track;
  });
  const rows = [...own, ...borrowed].sort((a, b) => a.disc_number - b.disc_number || a.track_number - b.track_number);
  return { rows, homes };
}

export function canonicalPositions(tracks: TrackRequest[]): Map<string, number> {
  return new Map(tracks.map((track, index) => [track.id, index + 1]));
}

export function orderTracks(
  tracks: TrackRequest[],
  filter: ReadonlySet<TrackGroup>,
  sort: TrackSort | null
): TrackRequest[] {
  const positions = canonicalPositions(tracks);
  const filtered = filter.size === 0 ? [...tracks] : tracks.filter((track) => filter.has(trackGroupOf(track)));
  if (sort === null) return filtered;
  const direction = sort.direction === "asc" ? 1 : -1;
  return filtered.sort((a, b) => {
    const missingA = sortValueMissing(a, sort.key);
    const missingB = sortValueMissing(b, sort.key);
    if (missingA !== missingB) return missingA ? 1 : -1;
    return (
      compareTracksBy(a, b, sort.key, positions) * direction || (positions.get(a.id) ?? 0) - (positions.get(b.id) ?? 0)
    );
  });
}

function lockFor(id: TrackActionId, permissions: TrackActionPermissions): TrackAction {
  if (id === "approve" || id === "reject") return { id, lock: permissions.isAdmin ? null : "adminOnly" };
  return { id, lock: permissions.canManage ? null : "ownerOrAdmin" };
}

export function trackActionsFor(track: TrackRequest, permissions: TrackActionPermissions): TrackAction[] {
  const ids: TrackActionId[] = [];
  const isFailed = track.status === RequestStatus.enum.failed;
  if (track.status === RequestStatus.enum.pending_approval) ids.push("approve", "reject");
  if (isFailed) ids.push(isReimportableFailure(track.failure_reason, track.downloaded_file) ? "reimport" : "retry");
  if (track.status === RequestStatus.enum.cancelled) ids.push("requeue");
  if (track.status === RequestStatus.enum.queued && track.priority === 0) ids.push("prioritize");
  if (track.status === RequestStatus.enum.complete) ids.push("upgrade");
  if (isFailed) ids.push(track.watch_enabled ? "stopWatch" : "resumeWatch");
  if (isCancellableStatus(track.status)) ids.push("cancel");
  return ids.map((id) => lockFor(id, permissions));
}

export function bulkActionTargets(selected: TrackRequest[], permissions: TrackActionPermissions): BulkActionCounts {
  const targets: BulkActionCounts = {
    retry: [],
    requeue: [],
    prioritize: [],
    upgrade: [],
    approve: [],
    reject: [],
    cancel: [],
  };
  for (const track of selected) {
    for (const action of trackActionsFor(track, permissions)) {
      const bulk = TRACK_ACTION_META[action.id].bulk;
      if (bulk !== null && action.lock === null) targets[bulk].push(track);
    }
  }
  return targets;
}

export function availableBulkActions(targets: BulkActionCounts) {
  return BULK_ACTION_ORDER.filter((id) => targets[id].length > 0);
}

export function idsOfStatus(tracks: TrackRequest[], status: RequestStatus): string[] {
  return tracks.filter((track) => track.status === status).map((track) => track.id);
}

export function trackProvenance(track: TrackRequest, release: ActiveRelease | null): TrackProvenance | null {
  if (track.status === RequestStatus.enum.complete) {
    return track.acquisition_source === null
      ? null
      : { source: track.acquisition_source, ref: track.acquisition_ref, license: track.acquisition_license };
  }
  if (release === null || track.status === RequestStatus.enum.failed) return null;
  return { source: release.source, ref: release.title, license: null };
}

export function trackFileLabel(file: TrackFile, labels: TrackFileLabels): string {
  const format = file.format.toUpperCase();
  if (file.lossless && file.bitsPerSample !== null && file.sampleRate !== null) {
    return `${format} · ${labels.sampling(file.bitsPerSample, file.sampleRate / HZ_PER_KHZ)}`;
  }
  return file.lossless || file.bitrateKbps === null ? format : `${format} · ${labels.bitrate(file.bitrateKbps)}`;
}

export function releaseFigures(release: ActiveRelease, format: ReleaseFigureFormat): string[] {
  const figures: string[] = [];
  if (release.totalBytes > 0) figures.push(format.size(release.doneBytes, release.totalBytes));
  if (release.etaMinutes !== null) figures.push(format.eta(release.etaMinutes));
  return figures;
}

export function formatDelegatedTo(delegatedTo: string | null): string | null {
  const trimmed = delegatedTo?.trim();
  if (!trimmed) return null;
  return titleCase(trimmed);
}

const DETAIL_TARGET_BY_CONTENT_TYPE: Record<RequestContainerType, (request: RequestListItem) => DetailTarget | null> = {
  [ContentType.enum.album]: (request) =>
    albumTarget({
      id: request.external_id,
      name: request.name,
      artistName: request.credited_artist,
      cover: request.album_art,
    }),
  [ContentType.enum.playlist]: (request) =>
    playlistLibraryTarget({
      id: request.id,
      name: request.name,
      cover: request.album_art,
    }),
};

export function requestDetailTarget(request: RequestListItem): DetailTarget | null {
  return DETAIL_TARGET_BY_CONTENT_TYPE[request.contentType](request);
}

function retriedAutomatically(track: TrackRequest, budget: RetryPolicy): boolean {
  const reason = track.failure_reason;
  return budget.enabled && track.watch_enabled && reason !== null && budget.retriedReasons.includes(reason);
}

export function retryNoteOf(track: TrackRequest, budget: RetryPolicy): RetryNote | null {
  if (track.status !== RequestStatus.enum.failed) return null;
  const refused = track.failure_reason === FailureReason.enum.source_refused;
  const general = { used: track.retry_count, max: budget.maxAttempts };
  const refusals = { used: track.refused_retry_count, max: budget.refusedMaxAttempts };
  const [own, other] = refused ? [refusals, general] : [general, refusals];
  const { used, max } = own;
  if (!retriedAutomatically(track, budget)) {
    const spent = [own, other].find((limit) => limit.used >= limit.max);
    return !track.watch_enabled && spent ? { kind: "stopped", max: spent.max } : { kind: "notWatched" };
  }
  if (track.failure_reason === FailureReason.enum.source_unavailable) return { kind: "waiting" };
  const at = track.next_retry_at === null ? null : new Date(track.next_retry_at);
  if (at !== null && at.getTime() > Date.now()) return { kind: "next", at, used, max, orAfterUpdate: refused };
  return { kind: "due", used, max };
}

function sourceWith(steps: readonly TrackAttemptStep[], outcome: TrackAttemptStep["outcome"]) {
  return steps.find((step) => step.outcome === outcome)?.source ?? null;
}

export function attemptFutureOf(
  track: TrackRequest,
  budget: RetryPolicy,
  latest: TrackAttempt | undefined
): AttemptFuture | null {
  const note = retryNoteOf(track, budget);
  if (note === null || note.kind === "notWatched") return null;
  if (note.kind === "stopped") return note;
  if (note.kind === "waiting") {
    return { kind: "waiting", source: sourceWith(latest?.steps ?? [], FailureReason.enum.source_unavailable) };
  }
  const left = Math.max(0, note.max - note.used);
  return note.kind === "next" ? { kind: "next", at: note.at, left } : { kind: "due", left };
}

export function attemptHeadOf(attempt: TrackAttempt, trackPaused: boolean): AttemptHead {
  if (attempt.outcome === null) return trackPaused ? { kind: "paused" } : { kind: "running" };
  if (attempt.outcome === "complete") return { kind: "complete" };
  if (attempt.outcome === "review") return { kind: "review" };
  const reason = attempt.failureReason;
  return { kind: "failed", reason, source: reason === null ? null : sourceWith(attempt.steps, reason) };
}

export function attemptStatusOf(head: AttemptHead): RequestStatus {
  if (head.kind === "complete") return RequestStatus.enum.complete;
  if (head.kind === "review") return RequestStatus.enum.pending_import_review;
  if (head.kind === "running") return RequestStatus.enum.searching;
  if (head.kind === "paused") return RequestStatus.enum.paused;
  return RequestStatus.enum.failed;
}

export function attemptBudgetOf(attempt: TrackAttempt, budget: RetryPolicy): AttemptBudget {
  if (attempt.counted) {
    const max = attempt.afterRefusal ? budget.refusedMaxAttempts : budget.maxAttempts;
    return { kind: "counted", number: attempt.retryNumber, max };
  }
  if (attempt.trigger === "sweep" || attempt.trigger === "update") return { kind: "free" };
  return null;
}

function isVisibleStep(step: TrackAttemptStep): step is VisibleAttemptStep {
  return step.outcome !== "skipped";
}

export function visibleAttemptSteps(steps: readonly TrackAttemptStep[]): VisibleAttemptStep[] {
  return steps.filter(isVisibleStep);
}

export function asSentence(clauses: readonly string[]): string {
  const joined = formatConjunction(clauses);
  return `${joined.charAt(0).toLocaleUpperCase()}${joined.slice(1)}.`;
}
