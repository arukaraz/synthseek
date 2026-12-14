import type { PurchaseLink } from "./types";

export const SUPPORT_LINKS_COLLAPSED_LIMIT = 3;

export const STORE_MARKS: Record<Exclude<PurchaseLink["store"], "other">, string> = {
  bandcamp: "bc",
  qobuz: "Q",
  sevenDigital: "7d",
  beatport: "bp",
  apple: "A",
  amazon: "a",
};
