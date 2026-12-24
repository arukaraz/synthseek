export const STAR_VALUES = [1, 2, 3, 4, 5] as const;

export const STAR_KEY_STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

export const STAR_SELECTOR = '[role="radio"]';
