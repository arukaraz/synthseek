import type { LibraryPlaylistsQuery } from "./types";

export const EDITABLE_PLAYLISTS_INPUT: LibraryPlaylistsQuery = {
  sort: "recent",
  direction: "desc",
};

export const LIBRARY_STALE_TIME = 60 * 1000;
export const LIBRARY_GC_TIME = 5 * 60 * 1000;
export const LIBRARY_COUNTS_STALE_TIME = 5 * 60 * 1000;
export const LIBRARY_BATCH_LIMIT = 50;
export const LIBRARY_BATCH_LIMIT_MAX = 200;
export const LOCAL_TRACK_CANDIDATES_STALE_MS = 60 * 1000;
