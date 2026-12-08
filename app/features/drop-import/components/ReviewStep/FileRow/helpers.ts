import type { TFunction } from "i18next";

import { qualityText } from "../../../helpers";
import type { DropImportFile, ReviewPhase } from "../../../types";
import { IDENTIFIED_BY_KEYS, NEED_LABEL_KEYS, RESULT_LABEL_KEYS, RESULT_TONES } from "../constants";
import { catalogCover, ownCoverOf, songOf, songTitleOf } from "../helpers";
import type { CoverSource, FileEntry, RowChip, RowSubtitle, RowText } from "../types";

export function rowTextOf(entry: FileEntry): RowText {
  const { file, standing, need } = entry;
  const song = songOf(file);
  if (standing === "waiting") return { title: file.original_name, subtitle: { kind: "quality" } };
  if (standing === "failed") return { title: file.original_name, subtitle: { kind: "unreadable" } };
  if (standing === "out") {
    return {
      title: file.original_name,
      subtitle: entry.leftOut === "copy" ? { kind: "secondCopy", title: songTitleOf(file) } : { kind: "leftOut" },
    };
  }
  if (file.own_tags !== null || need === null) {
    return {
      title: song === null ? file.original_name : song.title === "" ? null : song.title,
      subtitle: {
        kind: "song",
        artist: song === null || song.artist === "" ? null : song.artist,
        album: song?.album ?? "",
      },
    };
  }
  const title = file.tag_title ?? file.original_name;
  if (need === "twin") {
    return {
      title,
      subtitle: { kind: "copies", artist: file.tag_artist ?? song?.artist ?? "", count: entry.fellows.length },
    };
  }
  if (need === "misfit") return { title, subtitle: { kind: "text", text: file.original_name } };
  if (file.tag_artist) return { title, subtitle: { kind: "text", text: file.tag_artist } };
  return { title, subtitle: need === "nomatch" ? { kind: "noTags" } : { kind: "text", text: "" } };
}

export function rowSubtitleText(file: DropImportFile, subtitle: RowSubtitle, t: TFunction<"library">): string {
  switch (subtitle.kind) {
    case "text":
      return subtitle.text;
    case "song":
      return [subtitle.artist ?? t("dropImport.row.unknownArtist"), subtitle.album]
        .filter((part) => part.length > 0)
        .join(" · ");
    case "quality":
      return qualityText(file.facts?.quality ?? null, "");
    case "unreadable":
      return t("dropImport.row.unreadable");
    case "leftOut":
      return t("dropImport.row.leftOut");
    case "noTags":
      return t("dropImport.row.noTags");
    case "secondCopy":
      return t("dropImport.row.secondCopy", { title: subtitle.title });
    case "copies":
      return subtitle.artist === ""
        ? t("dropImport.row.copiesPlain", { count: subtitle.count })
        : t("dropImport.row.copies", { artist: subtitle.artist, count: subtitle.count });
  }
}

export function rowCoverOf(entry: FileEntry): CoverSource {
  const { file, standing, need } = entry;
  if (standing === "waiting" || standing === "failed") return { kind: "none" };
  if (file.own_tags !== null) return ownCoverOf(file, file.own_tags);
  if (need !== null && need !== "twin" && need !== "copy") return { kind: "none" };
  return catalogCover(file.match?.coverUrl ?? null);
}

export function rowChipOf(entry: FileEntry, phase: ReviewPhase): RowChip {
  const { file, standing, need } = entry;
  if (need !== null) return { tone: "warning", key: NEED_LABEL_KEYS[need] };
  switch (standing) {
    case "waiting":
      return { tone: "neutral", key: "dropImport.row.waiting" };
    case "added":
    case "have":
    case "out":
    case "failed":
      return { tone: RESULT_TONES[standing], key: RESULT_LABEL_KEYS[standing] };
    case "adding":
      return { tone: "active", key: "dropImport.row.adding" };
    case "needs":
    case "ready":
      if (phase === "adding") return { tone: "active", key: "dropImport.row.adding" };
      if (file.collision_choice === "mine") return { tone: "active", key: "dropImport.row.replaces" };
      return {
        tone: "active",
        key: file.identified_by === null ? RESULT_LABEL_KEYS.ready : IDENTIFIED_BY_KEYS[file.identified_by],
      };
  }
}
