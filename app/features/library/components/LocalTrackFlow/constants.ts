import type { LibraryKey } from "../../types";
import type { CopyKey, FactKey } from "./types";

export const FACT_LABEL_KEYS: Record<FactKey, LibraryKey> = {
  title: "dropImport.tags.title",
  artist: "dropImport.tags.artist",
  album: "dropImport.tags.album",
  track: "dropImport.tags.track",
  year: "dropImport.tags.year",
  genre: "dropImport.tags.genre",
  cover: "dropImport.tags.cover",
};

export const COPY_LABEL_KEYS: Record<CopyKey, LibraryKey> = {
  format: "localTrack.join.format",
  quality: "localTrack.join.quality",
  length: "localTrack.join.length",
};

export const OPEN_PARENTHESIS = "(";

export const CLOSE_PARENTHESIS = ")";

export const TAGS_ID_PREFIX = "local-tags";
