import type { ReviewCounts, ReviewPhase } from "../../../types";
import { RESULT_LABEL_KEYS, RESULT_TONES } from "../constants";
import type { ProgressSegment } from "../types";

export function stripSegments(counts: ReviewCounts, phase: ReviewPhase): ProgressSegment[] {
  const segments: ProgressSegment[] = [
    { key: "added", tone: RESULT_TONES.added, labelKey: RESULT_LABEL_KEYS.added, count: counts.added },
    {
      key: "ready",
      tone: RESULT_TONES.ready,
      labelKey: phase === "adding" ? "dropImport.row.adding" : RESULT_LABEL_KEYS.ready,
      count: counts.ready + counts.adding,
    },
    { key: "have", tone: RESULT_TONES.have, labelKey: RESULT_LABEL_KEYS.have, count: counts.have },
    { key: "needs", tone: "warning", labelKey: "dropImport.strip.needs", count: counts.needs },
    { key: "out", tone: RESULT_TONES.out, labelKey: RESULT_LABEL_KEYS.out, count: counts.out },
    { key: "failed", tone: RESULT_TONES.failed, labelKey: RESULT_LABEL_KEYS.failed, count: counts.failed },
    { key: "waiting", tone: "neutral", labelKey: "dropImport.row.waiting", count: counts.waiting },
  ];
  return segments.filter((segment) => segment.count > 0);
}

export function stripPercent(counts: ReviewCounts, phase: ReviewPhase): number {
  const done = phase === "adding" ? counts.added : counts.identified;
  return counts.total === 0 ? 0 : Math.round((done / counts.total) * 100);
}
