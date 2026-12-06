import type { ParseKeys } from "i18next";

import { DropImportFileStatus } from "@api/__generated__/types";
import type { DropImportUploadProgress } from "@hooks/api";
import type { PreviewClip } from "@hooks/ui/trackPreview";
import { extractAppCode } from "@modules/errors";
import { formatBytes } from "@utils/formatters";
import { foldText } from "@utils/search";
import { isDropImportBatchInFlight } from "@utils/status-helpers";

import {
  CONFLICT_HINT_KEYS,
  FILE_STATUS_KEYS,
  MOSAIC_TILES,
  NEEDS_HELP_STATUSES,
  RESULT_SEGMENT_ORDER,
  STAGED_AUDIO_PATH_PREFIX,
  STAGED_AUDIO_PATH_SUFFIX,
  STAGED_CLIP_KEY_PREFIX,
  STORED_BATCH_ID_MAX_LENGTH,
} from "./constants";
import type {
  BatchSegment,
  ChosenStep,
  CollisionQuality,
  DropImportBatchWithFiles,
  DropImportFile,
  DropImportIdentityConflict,
  DropImportStep,
  NeedsReason,
  UploadProgressView,
} from "./types";

function kilohertz(sampleRate: number): string {
  return String(Number((sampleRate / 1000).toFixed(1)));
}

export function collisionQualityLabel(quality: CollisionQuality): string {
  const format = quality.format.toUpperCase();
  if (quality.lossless && quality.bitsPerSample !== null && quality.sampleRate !== null) {
    return `${format} ${quality.bitsPerSample}/${kilohertz(quality.sampleRate)}`;
  }
  if (!quality.lossless && quality.bitrateKbps !== null) return `${format} ${quality.bitrateKbps} kbps`;
  return format;
}

export function qualityText(quality: CollisionQuality | null, unknownLabel: string): string {
  return quality === null ? unknownLabel : collisionQualityLabel(quality);
}

export function stripExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}

function songParts(song: { artist: string | null; title: string | null }): string[] {
  return [song.artist, song.title].filter((part): part is string => Boolean(part));
}

export function conflictSong(song: { artist: string | null; title: string | null }): string {
  return songParts(song).join(" - ");
}

export function conflictHint(conflict: DropImportIdentityConflict): {
  key: ParseKeys<"library">;
  values: { matched: string; observed?: string };
} {
  const keys = CONFLICT_HINT_KEYS[conflict.kind];
  const matched = conflictSong(conflict.matched);
  const observed = songParts(conflict.observed);
  return observed.length > 0
    ? { key: keys.known, values: { matched, observed: observed.join(" - ") } }
    : { key: keys.unknown, values: { matched } };
}

export function defaultMatchQuery(file: DropImportFile): string {
  const conflict = file.identity_conflict;
  const heard = conflict?.kind === "audio" ? songParts(conflict.observed) : [];
  if (heard.length > 0) return heard.join(" ");
  if (file.tag_artist && file.tag_title) return `${file.tag_artist} ${file.tag_title}`;
  if (file.tag_title) return file.tag_title;
  return stripExtension(file.original_name);
}

export function fileTitle(file: DropImportFile): string {
  return file.tag_title ?? file.original_name;
}

export function stagedFileClip(file: DropImportFile): PreviewClip {
  return {
    key: `${STAGED_CLIP_KEY_PREFIX}${file.id}`,
    subject: "file",
    src: `${STAGED_AUDIO_PATH_PREFIX}${encodeURIComponent(file.id)}${STAGED_AUDIO_PATH_SUFFIX}`,
    title: file.original_name,
    fallbackSeconds: file.duration_ms === null ? null : Math.round(file.duration_ms / 1000),
  };
}

export function needsHelp(file: DropImportFile): boolean {
  return NEEDS_HELP_STATUSES.has(file.status);
}

export function needsReason(file: DropImportFile): NeedsReason {
  if (file.status === DropImportFileStatus.enum.awaiting_choice) return "copy";
  return file.identity_conflict ? "conflict" : "unknown";
}

export function matchesFileQuery(file: DropImportFile, foldedQuery: string): boolean {
  if (foldedQuery === "") return true;
  return [file.original_name, file.tag_title, file.tag_artist, file.tag_album].some(
    (field) => field !== null && foldText(field).includes(foldedQuery)
  );
}

export function sameResult(a: DropImportFileStatus, b: DropImportFileStatus): boolean {
  return FILE_STATUS_KEYS[a] === FILE_STATUS_KEYS[b];
}

export function resultStatuses(): DropImportFileStatus[] {
  return DropImportFileStatus.options.filter(
    (status, index, all) => all.findIndex((other) => sameResult(other, status)) === index
  );
}

export function batchSegments(batch: DropImportBatchWithFiles): BatchSegment[] {
  return RESULT_SEGMENT_ORDER.map((status) => ({
    status,
    count: batch.files.filter((file) => sameResult(file.status, status)).length,
  })).filter((segment) => segment.count > 0);
}

export function segmentWidth(count: number, total: number): string {
  return `${total === 0 ? 0 : (count / total) * 100}%`;
}

export function tally<K>(keys: readonly K[]): Map<K, number> {
  const counts = new Map<K, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return counts;
}

export function toggledId(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
}

export function settledCount(batch: DropImportBatchWithFiles): number {
  return batch.imported_files + batch.already_in_library_files + batch.failed_files + batch.discarded_files;
}

export function settledPercent(batch: DropImportBatchWithFiles): number {
  if (batch.total_files === 0) return 0;
  return Math.round((settledCount(batch) / batch.total_files) * 100);
}

export function isMissingBatchError(error: unknown): boolean {
  return extractAppCode(error) === "DROP_IMPORT_BATCH_NOT_FOUND";
}

export function isStoredBatchId(raw: string): boolean {
  return raw.length <= STORED_BATCH_ID_MAX_LENGTH;
}

export function minimizedBatchValue(userId: string, batchId: string): string {
  return `${userId}/${batchId}`;
}

export function minimizedBatchOf(raw: string, userId: string | null): string | null {
  if (userId === null) return null;
  const owner = `${userId}/`;
  return raw.startsWith(owner) && raw.length > owner.length ? raw.slice(owner.length) : null;
}

export function keepsDockOnClose(batch: DropImportBatchWithFiles | undefined): boolean {
  if (batch === undefined) return true;
  return isDropImportBatchInFlight(batch.status) || batch.pending_files > 0;
}

export function uploadProgressView(progress: DropImportUploadProgress | null): UploadProgressView {
  if (progress === null || progress.totalBytes <= 0) {
    return { started: false, ratio: 0, percent: 0, sent: "", total: "" };
  }
  const ratio = Math.min(progress.sentBytes / progress.totalBytes, 1);
  return {
    started: true,
    ratio,
    percent: Math.floor(ratio * 100),
    sent: formatBytes(progress.sentBytes),
    total: formatBytes(progress.totalBytes),
  };
}

export function deriveStep(batch: DropImportBatchWithFiles | undefined, chosen: ChosenStep): DropImportStep {
  if (batch === undefined) return "upload";
  if (isDropImportBatchInFlight(batch.status)) return "check";
  if (chosen !== null) return chosen;
  return batch.pending_files > 0 ? "check" : "done";
}

export function nothingAdded(batch: DropImportBatchWithFiles): boolean {
  return (
    !isDropImportBatchInFlight(batch.status) &&
    batch.pending_files === 0 &&
    batch.imported_files + batch.already_in_library_files === 0
  );
}

function byFileName(a: DropImportFile, b: DropImportFile): number {
  return a.original_name.localeCompare(b.original_name, undefined, { numeric: true, sensitivity: "base" });
}

function trackIdsOf(files: readonly DropImportFile[], status: DropImportFileStatus): string[] {
  return [...files]
    .filter((file) => file.status === status)
    .sort(byFileName)
    .flatMap((file) => (file.track_request_id ? [file.track_request_id] : []));
}

export function addedTrackIds(files: readonly DropImportFile[]): string[] {
  return [...new Set(trackIdsOf(files, DropImportFileStatus.enum.imported))];
}

export function heldTrackIds(files: readonly DropImportFile[]): string[] {
  const added = new Set(addedTrackIds(files));
  return [...new Set(trackIdsOf(files, DropImportFileStatus.enum.already_in_library))].filter((id) => !added.has(id));
}

export function playlistTrackIds(files: readonly DropImportFile[], includeHeld: boolean): string[] {
  return includeHeld ? [...addedTrackIds(files), ...heldTrackIds(files)] : addedTrackIds(files);
}

export function mosaicCovers(files: readonly DropImportFile[]): string[] {
  const ordered = [
    ...files.filter((file) => file.status === DropImportFileStatus.enum.imported),
    ...files.filter((file) => file.status === DropImportFileStatus.enum.already_in_library),
  ];
  const covers = ordered.flatMap((file) => (file.cover_url ? [file.cover_url] : []));
  return [...new Set(covers)].slice(0, MOSAIC_TILES);
}

export function sharedAlbum(files: readonly DropImportFile[]): string | null {
  const albums = new Set(
    files.filter((file) => file.status === DropImportFileStatus.enum.imported).map((file) => file.tag_album)
  );
  if (albums.size !== 1) return null;
  const [album] = albums;
  return album ?? null;
}
