import type { TFunction } from "i18next";

import type { ArtistReview } from "@features/content-detail";
import type { ComparedCopy, TimelineBounds } from "@hooks/ui/copyComparison";
import { libraryCopyAudioSrc } from "@hooks/ui/trackPreview";
import { formatBytes, formatCalendarDate, formatTrackDuration } from "@utils/formatters";
import { matchesTerms, searchTerms } from "@utils/search";

import { BYTES_PER_MIB } from "../../constants";
import type { SystemProblem } from "../../types";
import {
  CONTAINER_DEFAULT_OWNER_ID,
  COVERS_LIMIT_UNIT,
  DISK_ANCHORS,
  DOWNLOADED_ALBUMS_HREF,
  HELD_FOR_REVIEW_HREF,
  LEFTOVER_PATH_SEPARATOR,
  MIB_PER_GIB,
  MS_PER_SECOND,
  RULER_TICKS,
  WAVEFORM,
} from "./constants";
import type {
  CopyPlace,
  DiskUsage,
  DiskUseDetail,
  DiskUseGroups,
  DiskUseRowKey,
  DiskUseRowModel,
  DiskUseTarget,
  DownloadedAlbum,
  DownloadedAlbumFilter,
  DuplicateCopy,
  LeftoverParts,
  DuplicateGroup,
  ArtistPair,
  PairedArtist,
  SystemProblemCopyParams,
} from "./types";

export function downloadedAlbumsIn(
  entries: readonly DownloadedAlbum[],
  filter: DownloadedAlbumFilter
): DownloadedAlbum[] {
  return filter === "all" ? [...entries] : entries.filter((entry) => entry.source === filter);
}

export function totalBytesOf(entries: readonly DownloadedAlbum[]): number {
  return entries.reduce((total, entry) => total + entry.sizeBytes, 0);
}

export function matchingRecycled<T extends { relativePath: string }>(
  entries: readonly T[] | undefined,
  search: string
): readonly T[] | undefined {
  const terms = searchTerms(search);
  if (entries === undefined || terms.length === 0) return entries;
  return entries.filter((entry) => matchesTerms(terms, [entry.relativePath]));
}

export function truncateMiddle(value: string, max: number): string {
  if (value.length <= max) return value;
  const tail = Math.floor((max - 1) / 2);
  const head = max - 1 - tail;
  return `${value.slice(0, head)}…${value.slice(value.length - tail)}`;
}

function ownerIdOrDefault(value: string): string {
  return value.length > 0 ? value : CONTAINER_DEFAULT_OWNER_ID;
}

export function problemCopyParams(problem: SystemProblem): SystemProblemCopyParams {
  switch (problem.kind) {
    case "downloads_unwritable":
      return { path: problem.path, puid: ownerIdOrDefault(problem.puid), pgid: ownerIdOrDefault(problem.pgid) };
    case "library_inaccessible":
    case "library_read_only":
      return {
        label: problem.label,
        path: problem.path,
        puid: ownerIdOrDefault(problem.puid),
        pgid: ownerIdOrDefault(problem.pgid),
      };
    case "catalog_unreachable":
    case "lastfm_key_needs_pro":
      return {};
    case "acoustid_user_key_soon":
    case "acoustid_user_key_missing":
      return { date: formatCalendarDate(problem.requiredFrom.toISOString()) ?? problem.requiredFrom.toISOString() };
    case "acoustid_user_key_refused":
      return { code: String(problem.code) };
    case "config_value_ignored":
      return { name: problem.name };
    case "data_low_space":
    case "downloads_low_space":
      return { free: formatBytes(problem.freeBytes) };
    case "library_low_space":
      return { free: formatBytes(problem.freeBytes), label: problem.label };
  }
}

export function describeCopies(group: DuplicateGroup, t: TFunction<"settings">): string {
  const formats = [...new Set(group.copies.map((copy) => copy.fileFormat.toUpperCase()))].join(", ");
  return [t("libraryScan.duplicates.copies", { count: group.copies.length }), formats].join(" · ");
}

export function placeOf(copy: DuplicateCopy): CopyPlace {
  const segments = copy.relativePath.split("/").slice(0, -1);
  return { label: copy.album ?? segments.at(-1) ?? "", folder: segments.join("/") };
}

export function spansLibraryPaths(group: DuplicateGroup): boolean {
  return new Set(group.copies.map((copy) => copy.libraryPath)).size > 1;
}

export function comparedCopiesOf(group: DuplicateGroup): ComparedCopy[] {
  return group.copies.map((copy) => ({
    id: copy.id,
    src: libraryCopyAudioSrc(copy.id),
    offsetSeconds: copy.offsetSeconds,
    loudnessLufs: copy.loudnessLufs,
    durationSeconds: copy.durationSeconds,
  }));
}

export function waveformPath(peaks: readonly number[]): string {
  return peaks
    .map((peak, index) => {
      const half = Math.max(WAVEFORM.MIN_BAR, (peak / WAVEFORM.PEAK_SCALE) * (WAVEFORM.HEIGHT / 2));
      return `M${index + 0.5} ${WAVEFORM.HEIGHT / 2 - half}V${WAVEFORM.HEIGHT / 2 + half}`;
    })
    .join("");
}

export function clockLabel(seconds: number): string {
  const sign = seconds < 0 ? "-" : "";
  return `${sign}${formatTrackDuration(Math.abs(seconds) * MS_PER_SECOND)}`;
}

export function rulerTicks(bounds: TimelineBounds): number[] {
  const span = bounds.end - bounds.start;
  return Array.from({ length: RULER_TICKS + 1 }, (_, index) => bounds.start + (span * index) / RULER_TICKS);
}

export function percent(fraction: number): string {
  return `${Math.min(Math.max(fraction, 0), 1) * 100}%`;
}

export function positionAtPointer(clientX: number, box: DOMRect, bounds: TimelineBounds): number {
  const fraction = box.width <= 0 ? 0 : (clientX - box.left) / box.width;
  return bounds.start + Math.min(Math.max(fraction, 0), 1) * (bounds.end - bounds.start);
}

export function mebibytesToGigabytes(mebibytes: number): number {
  return mebibytes / MIB_PER_GIB;
}

export function gigabytesToMebibytes(gigabytes: number): number {
  return Math.round(gigabytes * MIB_PER_GIB);
}

export function formatCoversLimit(maxSizeBytes: number): string {
  const gigabytes = maxSizeBytes / (BYTES_PER_MIB * MIB_PER_GIB);
  return `${Number(gigabytes.toFixed(2))} ${COVERS_LIMIT_UNIT}`;
}

export function coversBytesToRemove(
  draftGigabytes: number,
  savedMebibytes: number,
  sizeBytes: number,
  trimToFraction: number
): number {
  const draftMebibytes = gigabytesToMebibytes(draftGigabytes);
  if (draftMebibytes >= savedMebibytes) return 0;
  const draftBytes = draftMebibytes * BYTES_PER_MIB;
  if (sizeBytes <= draftBytes) return 0;
  return sizeBytes - Math.floor(draftBytes * trimToFraction);
}

export function copiesToRemove(draftKeep: number, copyCount: number, fewestKept: number): number {
  return Math.max(copyCount - Math.max(Math.floor(draftKeep), fewestKept), 0);
}

export function diskUseDetailParams(detail: DiskUseDetail): { size: string } | { count: number } {
  if (detail.kind === "limit" || detail.kind === "overLimit") return { size: formatCoversLimit(detail.maxSizeBytes) };
  return { count: detail.count };
}

function jumpTo(anchor: string): DiskUseTarget {
  return { kind: "jump", anchor };
}

function linkTo(href: string): DiskUseTarget {
  return { kind: "link", href };
}

function slotRow<T extends { sizeBytes: number }>(
  key: DiskUseRowKey,
  slot: T | null,
  target: DiskUseTarget,
  detailOf?: (slot: T) => DiskUseDetail
): DiskUseRowModel {
  if (!slot) return { key, state: "unread", sizeBytes: 0, detail: null, target };
  return { key, state: "measured", sizeBytes: slot.sizeBytes, detail: detailOf ? detailOf(slot) : null, target };
}

function coversRow(slot: DiskUsage["dataFolder"]["covers"]): DiskUseRowModel {
  const target = jumpTo(DISK_ANCHORS.covers);
  if (!slot) return { key: "covers", state: "unread", sizeBytes: 0, detail: null, target };
  if (!slot.ready) return { key: "covers", state: "counting", sizeBytes: 0, detail: null, target };
  const over = slot.sizeBytes > slot.maxSizeBytes;
  return {
    key: "covers",
    state: "measured",
    sizeBytes: slot.sizeBytes,
    detail: { kind: over ? "overLimit" : "limit", maxSizeBytes: slot.maxSizeBytes },
    target,
  };
}

function leftoversRow(slot: DiskUsage["downloadsFolder"]["leftovers"]): DiskUseRowModel {
  const target = jumpTo(DISK_ANCHORS.leftovers);
  if (slot?.waitingForDownloads) return { key: "leftovers", state: "unchecked", sizeBytes: 0, detail: null, target };
  return slotRow("leftovers", slot, target, (leftovers) => ({ kind: "files", count: leftovers.fileCount }));
}

export function diskUseGroups(usage: DiskUsage): DiskUseGroups {
  const { dataFolder, downloadsFolder } = usage;
  return {
    data: [
      coversRow(dataFolder.covers),
      slotRow("recycleBin", dataFolder.recycleBin, jumpTo(DISK_ANCHORS.recycleBin), (bin) => ({
        kind: "files",
        count: bin.fileCount,
      })),
      slotRow("heldForReview", dataFolder.heldForReview, linkTo(HELD_FOR_REVIEW_HREF), (held) => ({
        kind: "files",
        count: held.fileCount,
      })),
      slotRow("database", dataFolder.database, jumpTo(DISK_ANCHORS.database)),
      slotRow("unfinishedUploads", dataFolder.unfinishedUploads, jumpTo(DISK_ANCHORS.unfinishedUploads), (uploads) => ({
        kind: "batches",
        count: uploads.batchCount,
      })),
    ],
    downloads: [
      leftoversRow(downloadsFolder.leftovers),
      slotRow("downloadedAlbums", downloadsFolder.downloadedAlbums, linkTo(DOWNLOADED_ALBUMS_HREF), (albums) => ({
        kind: "albums",
        count: albums.albumCount,
      })),
    ],
  };
}

export function leftoverParts(path: string): LeftoverParts {
  const cut = path.lastIndexOf(LEFTOVER_PATH_SEPARATOR);
  if (cut < 0) return { name: path, folder: "" };
  return { name: path.slice(cut + 1), folder: path.slice(0, cut + 1) };
}

export function diskUseScale(groups: DiskUseGroups): number {
  const sizes = [...groups.data, ...groups.downloads]
    .filter((row) => row.state === "measured")
    .map((row) => row.sizeBytes);
  return Math.max(1, ...sizes);
}

export function pairedArtistLabel(artist: PairedArtist, other: PairedArtist, t: TFunction<"settings">): string {
  if (artist.name !== other.name) return artist.name;
  const id = artist.catalogArtistIds[0] ?? artist.mbid ?? artist.id;
  return t("libraryScan.artistPairs.nameWithId", { name: artist.name, id });
}

export function artistReviewOf(pair: ArtistPair, current: 0 | 1): ArtistReview {
  const side = (artist: PairedArtist) => ({
    libraryArtistId: artist.id,
    catalogArtistId: artist.catalogArtistIds[0] ?? null,
    name: artist.name,
  });
  return { sides: [side(pair.first), side(pair.second)], current };
}
