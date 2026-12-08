import type { ParseKeys } from "i18next";

import type { DropImportFile, FileStanding, NeedReason, ResultKind } from "../../types";
import type { StatusChipTone } from "../../styles";
import type { OwnNumberField, OwnTagField, SharedTagField, SongFit, TwinCompareRow } from "./types";

export const ALBUM_KEY_PREFIX = "album:";

export const MULTI_KEY = "multi";

export const STAGED_COVER_PATH_SUFFIX = "/cover";

export const EMBEDDED_COVER_PATH_SUFFIX = "/embedded-cover";

export const COVER_VERSION_PARAM = "v";

export const ACCEPTED_COVER_TYPES = "image/jpeg,image/png,image/webp,image/gif";

export const CHOOSE_IMAGE_VALUE = "choose";

export const NAME_PART_SEPARATOR = " - ";

export const NAME_WORD_BREAKS: readonly string[] = ["_", "-"];

export const MAX_NAME_TRACK_DIGITS = 2;

export const OBSERVED_CANDIDATE_LIMIT = 3;

export const SAME_LENGTH_TOLERANCE_SECONDS = 3;

export const OWN_TAG_MAX_LENGTH = 500;

export const SONG_QUERY_MAX_LENGTH = 500;

export const STAGED_BYTES_GONE: ReadonlySet<FileStanding> = new Set(["adding", "added", "have", "failed"]);

export const NEED_ORDER: readonly NeedReason[] = [
  "nomatch",
  "title",
  "retitle",
  "conflict",
  "length",
  "twin",
  "copy",
  "misfit",
];

export const RESULT_ORDER: readonly ResultKind[] = ["ready", "added", "have", "out", "failed"];

export const CHECKABLE_NEEDS: ReadonlySet<NeedReason> = new Set(["nomatch", "title", "retitle"]);

export const NEED_LABEL_KEYS: Record<NeedReason, ParseKeys<"library">> = {
  nomatch: "dropImport.need.nomatch",
  title: "dropImport.need.title",
  retitle: "dropImport.need.retitle",
  conflict: "dropImport.need.conflict",
  length: "dropImport.need.length",
  twin: "dropImport.need.twin",
  copy: "dropImport.need.copy",
  misfit: "dropImport.need.misfit",
};

export const RESULT_LABEL_KEYS: Record<ResultKind, ParseKeys<"library">> = {
  ready: "dropImport.result.ready",
  added: "dropImport.result.added",
  have: "dropImport.result.have",
  out: "dropImport.result.out",
  failed: "dropImport.result.failed",
};

export const RESULT_TONES: Record<ResultKind, StatusChipTone> = {
  ready: "active",
  added: "success",
  have: "info",
  out: "neutral",
  failed: "danger",
};

export const IDENTIFIED_BY_KEYS: Record<NonNullable<DropImportFile["identified_by"]>, ParseKeys<"library">> = {
  both: "dropImport.by.both",
  tags: "dropImport.by.tags",
  sound: "dropImport.by.sound",
  user: "dropImport.by.user",
  own: "dropImport.by.own",
};

export const FIT_LABEL_KEYS: Record<SongFit, ParseKeys<"library">> = {
  same: "dropImport.fit.same",
  different_length: "dropImport.fit.differentLength",
  different_version: "dropImport.fit.differentVersion",
};

export const OWN_TAG_FIELDS: readonly OwnTagField[] = [
  "title",
  "artist",
  "albumArtist",
  "album",
  "trackNumber",
  "discNumber",
  "year",
  "genre",
  "isrc",
];

export const OWN_NUMBER_FIELDS: ReadonlySet<OwnTagField> = new Set<OwnNumberField>([
  "trackNumber",
  "discNumber",
  "year",
]);

export const OWN_TAG_LABEL_KEYS: Record<OwnTagField, ParseKeys<"library">> = {
  title: "dropImport.tags.title",
  artist: "dropImport.tags.artist",
  albumArtist: "dropImport.tags.albumArtist",
  album: "dropImport.tags.album",
  trackNumber: "dropImport.tags.trackNumber",
  discNumber: "dropImport.tags.discNumber",
  year: "dropImport.tags.year",
  genre: "dropImport.tags.genre",
  isrc: "dropImport.tags.isrc",
};

export const SHARED_TAG_FIELDS: readonly SharedTagField[] = ["artist", "album", "year", "genre"];

export const TWIN_ROW_LABEL_KEYS: Record<TwinCompareRow["key"], ParseKeys<"library">> = {
  quality: "dropImport.compare.quality",
  length: "dropImport.compare.length",
  size: "dropImport.compare.size",
};

export const ARROW_STEPS: Readonly<Record<string, 1 | -1>> = { ArrowDown: 1, ArrowUp: -1 };

export const ROW_SELECT_KEYS: ReadonlySet<string> = new Set(["Enter", " "]);

export const ROW_SELECTOR = "[data-row]";
export const SAVED_ROW_LABEL_KEYS = {
  title: "dropImport.tags.title",
  artist: "dropImport.tags.artist",
  album: "dropImport.tags.album",
  track: "dropImport.tags.track",
  year: "dropImport.tags.year",
  genre: "dropImport.tags.genre",
  cover: "dropImport.tags.cover",
} as const satisfies Record<string, ParseKeys<"library">>;
