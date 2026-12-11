import { matchesTerms, searchTerms } from "@utils/search";

import { BYTES_PER_MIB, LOG_LIMIT_UNIT, REFRESH_INTERVAL_VALUES } from "./constants";
import type { LogEntry } from "./types";

export function formatLogLimit(maxSizeBytes: number): string {
  return `${Number((maxSizeBytes / BYTES_PER_MIB).toFixed(2))} ${LOG_LIMIT_UNIT}`;
}

export function logBytesToDrop(draftMebibytes: number, sizeBytes: number): number {
  return Math.max(sizeBytes - draftMebibytes * BYTES_PER_MIB, 0);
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
