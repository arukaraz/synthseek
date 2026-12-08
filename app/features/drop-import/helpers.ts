import type { ParseKeys } from "i18next";

import { DropImportFileStatus } from "@api/__generated__/types";
import type { DropImportUploadProgress } from "@hooks/api";
import type { PreviewClip } from "@hooks/ui/trackPreview";
import { extractAppCode } from "@modules/errors";
import { formatBytes } from "@utils/formatters";
import { isDropImportBatchInFlight, isDropImportBatchSettled } from "@utils/status-helpers";

import {
  MOSAIC_TILES,
  PHASE_DESCRIPTION_KEYS,
  STAGED_AUDIO_PATH_SUFFIX,
  STAGED_CLIP_KEY_PREFIX,
  STAGED_FILE_PATH_PREFIX,
  STANDING_OF_STATUS,
  STORED_BATCH_ID_MAX_LENGTH,
} from "./constants";
import type {
  ChosenStep,
  CollisionQuality,
  DropImportBatchWithFiles,
  DropImportFile,
  DropImportOwnTags,
  DropImportStep,
  FileStanding,
  NeedReason,
  ReviewCounts,
  ReviewPhase,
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

export function stagedFilePath(fileId: string, suffix: string): string {
  return `${STAGED_FILE_PATH_PREFIX}${encodeURIComponent(fileId)}${suffix}`;
}

export function stagedFileClip(file: DropImportFile): PreviewClip {
  return {
    key: `${STAGED_CLIP_KEY_PREFIX}${file.id}`,
    subject: "file",
    src: stagedFilePath(file.id, STAGED_AUDIO_PATH_SUFFIX),
    title: file.original_name,
    fallbackSeconds: file.duration_ms === null ? null : Math.round(file.duration_ms / 1000),
  };
}

export function standingOf(file: DropImportFile): FileStanding {
  return STANDING_OF_STATUS[file.status];
}

export function ownTagsComplete(tags: Pick<DropImportOwnTags, "title" | "artist">): boolean {
  return tags.title.trim() !== "" && tags.artist.trim() !== "";
}

export function needOf(file: DropImportFile, grouped: boolean): NeedReason | null {
  if (file.status === DropImportFileStatus.enum.awaiting_choice) return "copy";
  if (file.status !== DropImportFileStatus.enum.pending_match) return null;
  if (file.own_tags !== null) return ownTagsComplete(file.own_tags) ? "retitle" : "title";
  if (file.identity_conflict !== null) return file.identity_conflict.kind === "length" ? "length" : "conflict";
  if (file.twin_of !== null && file.match !== null) return "twin";
  if (grouped && file.group_album_id !== null && file.match === null) return "misfit";
  return "nomatch";
}

export function reviewCounts(files: readonly DropImportFile[]): ReviewCounts {
  const of = (standing: FileStanding) => files.filter((file) => standingOf(file) === standing).length;
  const counts = {
    waiting: of("waiting"),
    needs: of("needs"),
    ready: of("ready"),
    adding: of("adding"),
    added: of("added"),
    have: of("have"),
    out: of("out"),
    failed: of("failed"),
  };
  const identified = counts.ready + counts.adding + counts.added + counts.have + counts.out + counts.failed;
  return { ...counts, identified, total: files.length };
}

export function reviewPhase(batch: DropImportBatchWithFiles): ReviewPhase {
  if (!isDropImportBatchInFlight(batch.status)) return "review";
  return batch.files.some((file) => standingOf(file) === "adding") ? "adding" : "reading";
}

export function segmentWidth(count: number, total: number): string {
  return `${total === 0 ? 0 : (count / total) * 100}%`;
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
  return !isDropImportBatchSettled(batch.status) || batch.pending_files > 0;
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
  if (!isDropImportBatchSettled(batch.status)) return "check";
  return chosen ?? "done";
}

export function descriptionKeyOf(
  step: DropImportStep,
  batch: DropImportBatchWithFiles | undefined
): ParseKeys<"library"> {
  if (step === "check" && batch !== undefined) return PHASE_DESCRIPTION_KEYS[reviewPhase(batch)];
  return step === "done" ? "dropImport.modal.description.done" : "dropImport.modal.description.upload";
}

export function nothingAdded(batch: DropImportBatchWithFiles): boolean {
  return (
    isDropImportBatchSettled(batch.status) &&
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

function albumNameOf(file: DropImportFile): string | null {
  return file.match?.album ?? file.own_tags?.album ?? file.tag_album;
}

export function sharedAlbum(files: readonly DropImportFile[]): string | null {
  const albums = new Set(
    files.filter((file) => file.status === DropImportFileStatus.enum.imported).map((file) => albumNameOf(file) || null)
  );
  if (albums.size !== 1) return null;
  const [album] = albums;
  return album ?? null;
}

export function keptAsTheyAreCount(files: readonly DropImportFile[]): number {
  return files.filter((file) => file.status === DropImportFileStatus.enum.imported && file.own_tags !== null).length;
}
