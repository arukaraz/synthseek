import type { DownloadedAlbumFilter } from "./types";

export const QUARANTINE_FILENAME_MAX = 64;

export const DOWNLOADED_ALBUM_FILTERS: readonly DownloadedAlbumFilter[] = ["all", "torrent", "usenet"];

export const DUPLICATE_RESOLUTIONS = ["ask", "automatic"] as const;

export const CONTAINER_DEFAULT_OWNER_ID = "1000";

export const MS_PER_SECOND = 1000;

export const BYTES_PER_MIB = 1024 * 1024;

export const MIB_PER_GIB = 1024;

export const COVERS_LIMIT_UNIT = "GB";

export const COVERS_LIMIT_MIN_GB = 0.25;

export const COVERS_LIMIT_MAX_GB = 1024;

export const COVERS_LIMIT_STEP_GB = 0.25;

export const DISK_USE_GROUP_KEYS = ["data", "downloads"] as const;

export const HELD_FOR_REVIEW_HREF = "/settings/maintenance/review";

export const DOWNLOADED_ALBUMS_HREF = "/settings/maintenance/downloaded-albums";

export const DISK_ANCHORS = {
  covers: "disk.covers",
  coversLimit: "disk.coversLimit",
  recycleBin: "disk.recycleBin",
  database: "disk.database",
  unfinishedUploads: "disk.unfinishedUploads",
  leftovers: "disk.leftovers",
  catalog: "disk.catalog",
  emptyFolders: "disk.emptyFolders",
  databaseCopies: "disk.databaseCopies",
} as const;

export const LEFTOVER_PATH_SEPARATOR = "/";

export const RULER_TICKS = 5;

export const SEEK_STEP_SECONDS = 5;

export const WAVEFORM = {
  HEIGHT: 100,
  PEAK_SCALE: 255,
  MIN_BAR: 0.5,
} as const;
