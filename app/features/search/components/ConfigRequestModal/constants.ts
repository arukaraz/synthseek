import type { RequestMatchingMode } from "@api/__generated__/types";
import type { ParseKeys } from "i18next";

import type {
  AlbumScopeChoice,
  ArtistMonitorScopeOption,
  AvailabilityOption,
  BitrateOption,
  LossFallbackOption,
  MatchingOption,
  DownloadSourceKey,
  QualityModeOption,
  RecipeCopyKeys,
  RecipeCopyKind,
  RecipeRowKey,
  RequestPresetOrigin,
  SourceRowLabels,
  UploadSpeedOption,
} from "./types";

export const RECIPE_ROW_LABEL_KEYS: Readonly<Record<RecipeRowKey, ParseKeys<"search">>> = {
  source: "config.rows.source",
  quality: "config.rows.quality",
  matching: "config.rows.matching",
  peer: "config.rows.peer",
  destination: "config.rows.destination",
};

export const RECIPE_COPY_KEYS: Readonly<Record<RecipeCopyKind, RecipeCopyKeys>> = {
  request: {
    heading: "config.preset.heading",
    changes: "config.preset.changes",
    restoreAll: "config.preset.restoreAll",
    restoreRow: "config.preset.restoreRow",
  },
  preset: {
    heading: "config.presetEditor.heading",
    changes: "config.presetEditor.changes",
    restoreAll: "config.preset.restoreAll",
    restoreRow: "config.presetEditor.restoreRow",
  },
};

export const BLOCKED_COPY_KEYS: Readonly<Record<RecipeCopyKind | "locked", ParseKeys<"search">>> = {
  request: "config.fit.blockedText",
  preset: "config.fit.blockedPreset",
  locked: "config.fit.blockedLocked",
};

export const PRESET_ORIGIN_KEYS: Readonly<Record<RequestPresetOrigin, ParseKeys<"search">>> = {
  user: "config.preset.origin.user",
  server: "config.preset.origin.server",
  last: "config.preset.origin.last",
  factory: "config.preset.origin.factory",
};

export const MATCHING_LABEL_KEYS: Readonly<Record<RequestMatchingMode, ParseKeys<"search">>> = {
  strict: "config.options.matching.strict.label",
  flexible: "config.options.matching.flexible.label",
};

export const LOSS_FALLBACK_OPTIONS: LossFallbackOption[] = [
  {
    value: "strict",
    labelKey: "config.options.ifNoFlac.strict",
    descriptionKey: "config.options.matching.losslessStrict.description",
  },
  {
    value: "flexible",
    labelKey: "config.options.ifNoFlac.flexible",
    descriptionKey: "config.options.matching.losslessFlexible.description",
  },
];

export const SOURCE_PRIORITY_ORDER: DownloadSourceKey[] = [
  "slskd",
  "subsonic",
  "usenet",
  "torrent",
  "ytdlp",
  "soundcloud",
  "archive",
];

export const SOURCE_ROW_LABELS: Record<DownloadSourceKey, SourceRowLabels> = {
  slskd: {
    labelKey: "config.options.acquisition.slskd.label",
    descriptionKey: "config.options.acquisition.slskd.description",
  },
  usenet: {
    labelKey: "config.options.acquisition.usenet.label",
    descriptionKey: "config.options.acquisition.usenet.description",
  },
  torrent: {
    labelKey: "config.options.acquisition.torrent.label",
    descriptionKey: "config.options.acquisition.torrent.description",
  },
  ytdlp: {
    labelKey: "config.options.acquisition.ytdlp.label",
    descriptionKey: "config.options.acquisition.ytdlp.description",
  },
  subsonic: {
    labelKey: "config.options.acquisition.subsonic.label",
    descriptionKey: "config.options.acquisition.subsonic.description",
  },
  soundcloud: {
    labelKey: "config.options.acquisition.soundcloud.label",
    descriptionKey: "config.options.acquisition.soundcloud.description",
  },
  archive: {
    labelKey: "config.options.acquisition.archive.label",
    descriptionKey: "config.options.acquisition.archive.description",
  },
};

export const ALBUM_SCOPE_CHOICES: AlbumScopeChoice[] = [
  {
    value: "album",
    labelKey: "config.options.monitor.album.label",
    descriptionKey: "config.options.monitor.album.description",
  },
  {
    value: "entireArtist",
    labelKey: "config.options.monitor.artist.label",
    descriptionKey: "config.options.monitor.artist.description",
  },
];

export const DEFAULT_MONITOR_SCOPE = "album" as const;

export const DEFAULT_ALBUM_ARTIST_SCOPE = "all" as const;

export const ARTIST_MONITOR_SCOPE_OPTIONS: ArtistMonitorScopeOption[] = [
  {
    value: "all",
    labelKey: "config.options.artistMonitor.all.label",
    descriptionKey: "config.options.artistMonitor.all.description",
  },
  {
    value: "future",
    labelKey: "config.options.artistMonitor.future.label",
    descriptionKey: "config.options.artistMonitor.future.description",
  },
  {
    value: "missing",
    labelKey: "config.options.artistMonitor.missing.label",
    descriptionKey: "config.options.artistMonitor.missing.description",
  },
  {
    value: "none",
    labelKey: "config.options.artistMonitor.none.label",
    descriptionKey: "config.options.artistMonitor.none.description",
  },
];

export const DEFAULT_ARTIST_MONITOR_SCOPE = "all" as const;

export const BITRATE_OPTIONS: BitrateOption[] = [
  { value: 320, label: "320 kbps", descriptionKey: "config.options.bitrate.best" },
  { value: 256, label: "256 kbps", descriptionKey: "config.options.bitrate.high" },
  { value: 192, label: "192 kbps", descriptionKey: "config.options.bitrate.good" },
  { value: 128, label: "128 kbps", descriptionKey: "config.options.bitrate.low" },
];

export const MATCHING_OPTIONS: MatchingOption[] = [
  {
    value: "strict",
    labelKey: "config.options.matching.strict.label",
    descriptionKey: "config.options.matching.strict.description",
  },
  {
    value: "flexible",
    labelKey: "config.options.matching.flexible.label",
    descriptionKey: "config.options.matching.flexible.description",
  },
];

export const QUALITY_MODE_OPTIONS: QualityModeOption[] = [
  {
    value: "standard",
    labelKey: "config.options.qualityMode.standard.label",
    descriptionKey: "config.options.qualityMode.standard.description",
  },
  {
    value: "lossless",
    labelKey: "config.options.qualityMode.lossless.label",
    descriptionKey: "config.options.qualityMode.lossless.description",
  },
];

export const UPLOAD_SPEED_OPTIONS: UploadSpeedOption[] = [
  {
    value: 0,
    labelKey: "config.options.uploadSpeed.any.label",
    descriptionKey: "config.options.uploadSpeed.any.description",
  },
  { value: 102400, label: "100 KB/s", descriptionKey: "config.options.uploadSpeed.kb100.description" },
  { value: 512000, label: "500 KB/s", descriptionKey: "config.options.uploadSpeed.kb500.description" },
  { value: 1048576, label: "1 MB/s", descriptionKey: "config.options.uploadSpeed.mb1.description" },
];

export const AVAILABILITY_OPTIONS: AvailabilityOption[] = [
  {
    value: "any",
    labelKey: "config.options.availability.any.label",
    descriptionKey: "config.options.availability.any.description",
  },
  {
    value: "free",
    labelKey: "config.options.availability.free.label",
    descriptionKey: "config.options.availability.free.description",
  },
];
