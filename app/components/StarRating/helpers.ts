import { STAR_KEY_STEPS, STAR_SELECTOR, STAR_VALUES } from "./constants";

export function nextRatingOf(current: number | null, picked: number): number | null {
  return current === picked ? null : picked;
}

export function focusStar(group: HTMLElement | null, value: number): void {
  group?.querySelectorAll<HTMLElement>(STAR_SELECTOR)[value - 1]?.focus({ preventScroll: true });
}

export function steppedStar(key: string, from: number): number | null {
  if (key === "Home") return 1;
  if (key === "End") return STAR_VALUES.length;
  const step = STAR_KEY_STEPS[key];
  if (step === undefined) return null;
  return ((from - 1 + step + STAR_VALUES.length) % STAR_VALUES.length) + 1;
}
