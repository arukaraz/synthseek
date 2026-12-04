import { DropImportFileStatus } from "@api/__generated__/types";
import { isDropImportBatchInFlight } from "@utils/status-helpers";

import { MOSAIC_TILES, NEEDS_HELP_STATUSES } from "./constants";
import type { CollisionQuality, DropImportBatchWithFiles, DropImportFile, DropImportStep } from "./types";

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

export function stripExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}

export function defaultMatchQuery(file: DropImportFile): string {
  if (file.tag_artist && file.tag_title) return `${file.tag_artist} ${file.tag_title}`;
  if (file.tag_title) return file.tag_title;
  return stripExtension(file.original_name);
}

export function fileTitle(file: DropImportFile): string {
  return file.tag_title ?? file.original_name;
}

export function needsHelp(file: DropImportFile): boolean {
  return NEEDS_HELP_STATUSES.has(file.status);
}

export function settledCount(batch: DropImportBatchWithFiles): number {
  return batch.imported_files + batch.already_in_library_files + batch.failed_files + batch.discarded_files;
}

export function settledPercent(batch: DropImportBatchWithFiles): number {
  if (batch.total_files === 0) return 0;
  return Math.round((settledCount(batch) / batch.total_files) * 100);
}

export function canSkip(batch: DropImportBatchWithFiles): boolean {
  return !isDropImportBatchInFlight(batch.status) && batch.pending_files > 0;
}

export function deriveStep(batch: DropImportBatchWithFiles | undefined, skipped: boolean): DropImportStep {
  if (batch === undefined) return "upload";
  if (isDropImportBatchInFlight(batch.status)) return "check";
  if (batch.pending_files > 0 && !skipped) return "check";
  return "done";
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

export function firstAddedTitle(files: readonly DropImportFile[]): string | null {
  const first = [...files].sort(byFileName).find((file) => file.status === DropImportFileStatus.enum.imported);
  return first ? fileTitle(first) : null;
}
