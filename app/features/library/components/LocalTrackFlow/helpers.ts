import type {
  LibraryTrackItem,
  LocalLinkPreview,
  LocalSongCopy,
  LocalSongFacts,
} from "@hooks/api/queries/library/types";
import { LOSSLESS_FORMATS } from "@hooks/ui/player/constants";
import i18n from "@locale";
import { formatTrackDuration } from "@utils/formatters";
import { Search, Tag } from "lucide-react";

import type { LibraryLocalActions, LibraryMenuAction } from "../../types";
import { CLOSE_PARENTHESIS, OPEN_PARENTHESIS } from "./constants";
import type { CopyLabels, CopyRow, FactLabels, FactRow, JoinChoice } from "./types";

export function isLengthMismatch(fit: LocalLinkPreview["song"]["fit"]): boolean {
  return fit !== null && fit !== "same";
}

export function localMenuActions(
  item: LibraryTrackItem,
  actions: LibraryLocalActions,
  canEditTags: boolean
): LibraryMenuAction[] {
  if (!item.local) return [];
  const find: LibraryMenuAction = {
    key: "find",
    icon: Search,
    label: i18n.t("library:page.actions.findInCatalog"),
    onSelect: () => actions.openFind(item),
  };
  if (!canEditTags || !item.tagsEditable) return [find];
  return [
    find,
    {
      key: "tags",
      icon: Tag,
      label: i18n.t("library:page.actions.editTags"),
      onSelect: () => actions.openTags(item),
    },
  ];
}

function withoutParentheses(text: string): string {
  let depth = 0;
  let kept = "";
  for (const char of text) {
    if (char === OPEN_PARENTHESIS) depth += 1;
    else if (char === CLOSE_PARENTHESIS) depth = Math.max(depth - 1, 0);
    else if (depth === 0) kept += char;
  }
  return kept
    .split(" ")
    .filter((word) => word.length > 0)
    .join(" ");
}

export function defaultLocalQuery(item: Pick<LibraryTrackItem, "artist" | "title">): string {
  return withoutParentheses(`${item.artist} ${item.title}`);
}

function numberText(value: number | null): string {
  return value === null ? "" : String(value);
}

export function factRows(now: LocalSongFacts, after: LocalSongFacts, labels: FactLabels): FactRow[] {
  return [
    { key: "title", now: now.title, after: after.title },
    { key: "artist", now: now.artist, after: after.artist },
    { key: "album", now: now.album, after: after.album },
    { key: "track", now: numberText(now.trackNumber), after: numberText(after.trackNumber) },
    { key: "year", now: numberText(now.year), after: numberText(after.year) },
    { key: "genre", now: now.genre, after: after.genre },
    { key: "cover", now: now.cover ? labels.inFile : "", after: after.cover ? labels.fromCatalog : "" },
  ];
}

function qualityOf(copy: LocalSongCopy, labels: CopyLabels): string {
  if (copy.format !== null && LOSSLESS_FORMATS.includes(copy.format.toLowerCase())) return labels.lossless;
  return copy.bitrateKbps === null ? "" : labels.kbps(copy.bitrateKbps);
}

function copyCells(copy: LocalSongCopy | null, labels: CopyLabels): Record<CopyRow["key"], string> {
  if (copy === null) return { format: labels.noFile, quality: "", length: "" };
  return {
    format: copy.format === null ? "" : copy.format.toUpperCase(),
    quality: qualityOf(copy, labels),
    length: formatTrackDuration(copy.durationMs),
  };
}

export function copyRows(have: LocalSongCopy | null, mine: LocalSongCopy | null, labels: CopyLabels): CopyRow[] {
  const haveCells = copyCells(have, labels);
  const mineCells = copyCells(mine, labels);
  const keys: readonly CopyRow["key"][] = ["format", "quality", "length"];
  return keys.map((key) => ({ key, have: haveCells[key], mine: mineCells[key] }));
}

export function joinChoiceOf(preview: LocalLinkPreview, canJoin: boolean): JoinChoice {
  if (!canJoin) return "ask";
  if (preview.existing?.busy === true) return "busy";
  if (preview.own === null || preview.existing?.copy === null) return "single";
  return "pick";
}
