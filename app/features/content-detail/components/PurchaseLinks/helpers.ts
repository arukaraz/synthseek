import i18n from "@locale";

import { STORE_MARKS } from "./constants";
import type { PurchaseLink } from "./types";

export function linkName(link: PurchaseLink): string {
  if (link.kind === "search") return i18n.t("contentDetail:purchase.searchOn", { store: link.label });
  if (link.kind === "website") return i18n.t("contentDetail:purchase.officialWebsite");
  return link.label;
}

export function linkCaption(link: PurchaseLink): string {
  if (link.kind === "website") return link.label;
  return i18n.t(`contentDetail:purchase.kinds.${link.kind}`);
}

export function storeMark(link: PurchaseLink): string | null {
  return link.store === "other" ? null : STORE_MARKS[link.store];
}

export function collapsedLinks(links: readonly PurchaseLink[], limit: number): readonly PurchaseLink[] {
  if (links.length <= limit) return links;
  const search = links.find((link) => link.kind === "search");
  if (search === undefined) return links.slice(0, limit);
  return [...links.filter((link) => link !== search).slice(0, limit - 1), search];
}

export function leadsWithBandcamp(links: readonly PurchaseLink[]): boolean {
  const first = links.at(0);
  return first !== undefined && first.store === "bandcamp" && first.kind !== "search";
}
