import { matchesTerms, searchTerms } from "@utils/search";

import { BYTES_PER_MIB } from "../../constants";
import { LOG_LIMIT_UNIT, REFRESH_INTERVAL_VALUES } from "./constants";
import type { LogEntry } from "./types";

export function formatLogLimit(maxSizeBytes: number): string {
  return `${Number((maxSizeBytes / BYTES_PER_MIB).toFixed(2))} ${LOG_LIMIT_UNIT}`;
}

export function logBytesToDrop(
  draftMebibytes: number,
  sizeBytes: number,
  largestSegmentBytes: number,
  segmentCount: number
): number {
  const draftBytes = draftMebibytes * BYTES_PER_MIB;
  const segmentBytes = Math.max(1, Math.floor(draftBytes / segmentCount));
  if (sizeBytes <= draftBytes && largestSegmentBytes <= segmentBytes) return 0;
  return Math.max(sizeBytes - (draftBytes - segmentBytes), 0);
}

export function isRefreshOption(raw: string): boolean {
  return REFRESH_INTERVAL_VALUES.some((value) => value === raw);
}

export function filterEntries(entries: LogEntry[], activeLevels: ReadonlySet<string>, search: string): LogEntry[] {
  const terms = searchTerms(search);
  return entries.filter((entry) => {
    const levelOk = entry.level === null || activeLevels.has(entry.level);
    return levelOk && matchesTerms(terms, [entry.raw]);
  });
}

export function entriesToText(entries: LogEntry[]): string {
  return entries.map((entry) => entry.raw).join("\n");
}
