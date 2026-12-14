import type { AlphabetIndexEntry, AlphabetIndexSlot } from "./types";

export function alphabetIndexSlots(
  entries: readonly AlphabetIndexEntry[],
  letters: readonly string[],
  descending: boolean
): AlphabetIndexSlot[] {
  const byLetter = new Map(entries.map((entry) => [entry.letter, entry]));
  const ordered = descending ? [...letters].reverse() : letters;
  const slots = ordered.map((letter) => ({ letter, target: byLetter.get(letter) ?? null }));
  return slots.map((slot, index) => ({
    letter: slot.letter,
    target: slot.target ?? slots.slice(index + 1).find((next) => next.target)?.target ?? null,
  }));
}

function bandAt(position: number, start: number, length: number, bands: number): number {
  const ratio = (position - start) / Math.max(1, length);
  return Math.min(bands - 1, Math.max(0, Math.floor(ratio * bands)));
}

export function slotIndexAt(clientX: number, clientY: number, rect: DOMRect, count: number, columns: number): number {
  const rows = Math.ceil(count / columns);
  const row = bandAt(clientY, rect.top, rect.height, rows);
  const column = bandAt(clientX, rect.left, rect.width, columns);
  return Math.min(count - 1, row * columns + column);
}
