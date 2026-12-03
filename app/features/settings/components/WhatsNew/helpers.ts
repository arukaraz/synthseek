import { OPEN_DIALOG_SELECTOR } from "./constants";
import type { SegmentState, WhatsNewEntry } from "./types";

export function cardTotal(entry: WhatsNewEntry): number {
  return (entry.highlights?.length ?? 0) + 1;
}

export function hasHighlightMedia(entry: WhatsNewEntry): boolean {
  return (entry.highlights ?? []).some((highlight) => highlight.media !== undefined);
}

export function clampCard(index: number, total: number): number {
  return Math.max(0, Math.min(total - 1, index));
}

export function segmentState(index: number, current: number): SegmentState {
  if (index === current) return "current";
  return index < current ? "done" : "todo";
}

export function wrapSlide(index: number, total: number): number {
  return ((index % total) + total) % total;
}

export function mediaUrl(mediaPath: string, file: string): string {
  return `${mediaPath}/${encodeURIComponent(file)}`;
}

export function anotherDialogOpen(): boolean {
  return document.querySelector(OPEN_DIALOG_SELECTOR) !== null;
}
