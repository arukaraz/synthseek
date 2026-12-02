import i18n from "@locale";

import type { AcoustidAttention, Affix } from "./types";

export function acoustidAttentionOf(messageCode: string | undefined): AcoustidAttention | null {
  switch (messageCode) {
    case "ACOUSTID_USER_KEY_SOON":
      return { tone: "warning", message: "metadata.enrichment.acoustidStatus.soon" };
    case "ACOUSTID_USER_KEY_MISSING":
      return { tone: "danger", message: "maintenance.systemStatus.problems.acoustid_user_key_missing.title" };
    case "ACOUSTID_USER_KEY_REFUSED":
      return { tone: "danger", message: "maintenance.systemStatus.problems.acoustid_user_key_refused.title" };
    default:
      return null;
  }
}

export function previewName(affix: Affix, separator: string, username: string): string {
  const base = i18n.t("settings:plex.previewSampleName");
  if (affix === "off" || !username) return base;
  if (affix === "prefix") return `${username}${separator}${base}`;
  return `${base}${separator}${username}`;
}

export function buildRedirectUri(publicBaseUrl: string): string {
  if (!publicBaseUrl) return "";
  return `${publicBaseUrl.replace(/\/$/, "")}/api/auth/spotify/callback`;
}

export function withoutPriority<T extends { priority: number }>(source: T): Omit<T, "priority"> {
  const { priority: _priority, ...rest } = source;
  return rest;
}

export function sameOrder<K extends string>(left: readonly K[], right: readonly K[]): boolean {
  return left.length === right.length && left.every((key, index) => key === right[index]);
}
