import i18n from "@locale";
import { matchesTerms, searchTerms } from "@utils/search";
import { generateUuid } from "@utils/uuid";

import { MAX_FILE_BYTES } from "./constants";
import type { ImportCounts, ImportFormat, ImportPreviewResult, PickedTrack, TrackEntry, TrackStatus } from "./types";

export function formatFromName(name: string): ImportFormat | null {
  const lower = name.toLowerCase();
  if (lower.endsWith(".jspf")) return "jspf";
  if (lower.endsWith(".xspf")) return "xspf";
  if (lower.endsWith(".csv")) return "csv";
  return null;
}

export function formatFromUrl(url: string): ImportFormat | null {
  try {
    return formatFromName(new URL(url).pathname);
  } catch {
    return null;
  }
}

export function filenameFromUrl(url: string): string {
  try {
    const base = new URL(url).pathname.split("/").pop();
    return base && base.length > 0 ? base : "playlist";
  } catch {
    return "playlist";
  }
}

export function generateJobId(): string {
  return generateUuid();
}

export async function readFileAsText(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(i18n.t("library:jspfImport.errors.fileTooLarge"));
  }
  return file.text();
}

export async function fetchTextFromUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(i18n.t("library:jspfImport.errors.fetchFailed", { status: response.status }));
  }
  return response.text();
}

export function trackKey(collectionIndex: number, trackIndex: number): string {
  return `${collectionIndex}:${trackIndex}`;
}

export function matchConfidence(method: string): "exact" | "approx" | null {
  if (method === "unmatched") return null;
  if (method === "smart-search") return "approx";
  return "exact";
}

export function trackEntries(preview: ImportPreviewResult, picks: ReadonlyMap<string, PickedTrack>): TrackEntry[] {
  return preview.collections.flatMap((collection, collectionIndex) =>
    collection.tracks.map((track, index) => ({
      collection: collectionIndex,
      index,
      track,
      picked: picks.get(trackKey(collectionIndex, index))?.song ?? null,
    }))
  );
}

export function trackStatus(entry: TrackEntry): TrackStatus {
  if (entry.picked !== null) return "picked";
  if (entry.track.alreadyInLibrary) return "held";
  if (matchConfidence(entry.track.method) === "approx") return "close";
  return "download";
}

export function isFound(entry: TrackEntry): boolean {
  return entry.track.matched || entry.picked !== null;
}

export function isKept(entry: TrackEntry): boolean {
  return !isFound(entry) && entry.track.kept;
}

function statusRank(entry: TrackEntry): number {
  if (entry.picked !== null || matchConfidence(entry.track.method) === "approx") return 0;
  if (entry.track.alreadyInLibrary) return 2;
  return 1;
}

export function foundEntries(entries: readonly TrackEntry[], search: string): TrackEntry[] {
  const terms = searchTerms(search);
  const found = entries.filter(isFound);
  const filtered =
    terms.length > 0 ? found.filter((entry) => matchesTerms(terms, [entry.track.title, entry.track.artist])) : found;
  return filtered.sort((a, b) => statusRank(a) - statusRank(b));
}

export function importCounts(entries: readonly TrackEntry[], selected: ReadonlySet<string>): ImportCounts {
  let downloads = 0;
  let held = 0;
  let notFound = 0;
  for (const entry of entries) {
    if (!isFound(entry) && !entry.track.kept) {
      notFound++;
      continue;
    }
    if (!selected.has(trackKey(entry.collection, entry.index))) continue;
    if (entry.picked === null && entry.track.alreadyInLibrary) held++;
    else downloads++;
  }
  return { downloads, held, notFound };
}

export function buildSelectionArray(preview: ImportPreviewResult, selected: ReadonlySet<string>): number[][] {
  return preview.collections.map((collection, collectionIndex) =>
    collection.tracks
      .map((_, trackIndex) => trackIndex)
      .filter((trackIndex) => selected.has(trackKey(collectionIndex, trackIndex)))
  );
}

export function buildPicks(
  picks: ReadonlyMap<string, PickedTrack>,
  selected: ReadonlySet<string>
): { collection: number; track: number; externalId: string }[] {
  return [...picks.entries()]
    .filter(([key]) => selected.has(key))
    .map(([, pick]) => ({ collection: pick.collection, track: pick.track, externalId: pick.song.id }));
}

export function startingSelection(preview: ImportPreviewResult): Set<string> {
  const next = new Set<string>();
  preview.collections.forEach((collection, collectionIndex) =>
    collection.tracks.forEach((track, trackIndex) => {
      if (track.matched || track.kept) next.add(trackKey(collectionIndex, trackIndex));
    })
  );
  return next;
}
