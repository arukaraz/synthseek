import type { inferRouterOutputs } from "@trpc/server";
import type { ParseKeys } from "i18next";
import type { LucideIcon } from "lucide-react";

import type { AppRouter } from "@api/__generated__/types";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type MaintenanceCounts = RouterOutputs["maintenance"]["counts"];

export type SystemProblem = RouterOutputs["maintenance"]["systemStatus"]["problems"][number];

export type DiskLowSpaceProblem = Extract<SystemProblem, { kind: "data_low_space" | "downloads_low_space" }>;

export type JobSummary = RouterOutputs["jobs"]["list"][number];

export interface NextRunParts {
  value: string;
  unit?: string;
}

export type ServerSettings = RouterOutputs["settings"]["get"];

export type WantedTiming = ServerSettings["engine"]["wanted"]["timing"];

export type DownloadSourcesConfig = RouterOutputs["settings"]["get"]["downloadSources"];

export type DownloadSourcesAvailability = RouterOutputs["settings"]["downloadSourcesAvailability"];

export type ServerConnections = Pick<
  RouterOutputs["settings"]["get"]["connections"],
  "plex" | "navidrome" | "jellyfin"
>;

export type IntegrationHealth = "healthy" | "unhealthy" | "not_configured";

export type SlskdHealth = IntegrationHealth;

export type LidarrHealth = IntegrationHealth;

export interface EngineImportSettings {
  metadataConfidenceThreshold: number;
  acoustidIdentityGate: boolean;
}

export type SettingsPageGroup = "you" | "server" | "about";

export type SettingsPageId =
  | "account"
  | "privacy"
  | "customization"
  | "playback"
  | "accessibility"
  | "connections"
  | "notifications"
  | "releases"
  | "overview"
  | "members"
  | "download"
  | "library"
  | "metadata"
  | "maintenance"
  | "system"
  | "about";

export type SettingsBadgeKey = "problems" | "maintenance";

export type PresetAttentionKey = "own" | "server" | "members";

export type PresetMember = Pick<RouterOutputs["users"]["list"][number], "role" | "pendingApproval" | "requestPreset">;

export interface PresetAttention extends Readonly<Record<PresetAttentionKey, boolean>> {
  memberNeedsAttention: (member: PresetMember) => boolean;
}

export interface SettingsPage {
  id: SettingsPageId;
  group: SettingsPageGroup;
  href: string;
  labelKey: ParseKeys<"settings">;
  descriptionKey: ParseKeys<"settings">;
  icon: LucideIcon;
  badge?: SettingsBadgeKey;
  presetAttention?: PresetAttentionKey;
}

export type SettingsTabbedPageId =
  | "customization"
  | "connections"
  | "download"
  | "library"
  | "maintenance"
  | "releases"
  | "system";

export interface SettingsTab {
  href: string;
  labelKey: ParseKeys<"settings">;
  icon: LucideIcon;
  countKey?: keyof MaintenanceCounts;
  attentionKey?: keyof MaintenanceCounts;
  presetAttention?: PresetAttentionKey;
}

export interface SettingsSearchEntry {
  labelKey: ParseKeys<"settings">;
  page: SettingsPageId;
  href: string;
  anchor?: string;
  placeKey?: ParseKeys<"settings">;
  keywordsKey?: ParseKeys<"settings">;
  adminOnly?: boolean;
}

export interface SettingsSearchResult {
  entry: SettingsSearchEntry;
  label: string;
  place: string;
}

export type SettingsPaletteActionId =
  | "runLibraryScan"
  | "checkForUpdates"
  | "reviewUnidentified"
  | "createLocalUser"
  | "addLibraryPath"
  | "newApiKey"
  | "emptyRecycleBin"
  | "resolveDuplicates"
  | "downloadLogs";

export interface SettingsShortcutHandlers {
  onPalette: () => void;
  onSearch: () => void;
}

export interface SettingsPaletteAction {
  id: SettingsPaletteActionId;
  labelKey: ParseKeys<"settings">;
  page: SettingsPageId;
  href: string;
}
