import type { inferRouterOutputs } from "@trpc/server";
import type { ParseKeys } from "i18next";

import type { AppRouter, DownloadSourceKey } from "@api/__generated__/types";
import type { PlaybackServerKey } from "@utils/playback-servers";

import type { DownloadSourcesConfig, IntegrationHealth, ServerSettings } from "../../types";

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type ConnectionsEnrichment = {
  lastfmApiKey: string;
  lastfmApiSecret: string;
  fanartApiKey: string;
  songlinkApiKey: string;
  acoustidApiKey: string;
  acoustidUserKey: string;
  musicbrainzEmail: string;
  discogsToken: string;
  ticketmasterApiKey: string;
};

export interface ConnectionsSpotify {
  enabled: boolean;
  clientId: string;
  publicBaseUrl: string;
}

export type Affix = "off" | "prefix" | "suffix";

export interface PlexIntegrationCardProps {
  initial: {
    connection: { url: string; token: string };
    behavior: { libraryScan: boolean; playlistSync: boolean };
    naming: { plexPlaylistUsernameAffix: Affix; plexPlaylistUsernameSeparator: string };
  };
}

export interface SlskdEngineSearch {
  maxPeerAttempts: number;
  maxVariations: number;
  historyCleanupEnabled: boolean;
  maxHistorySearches: number;
  banAfterFailedAttempts: number;
  strictTierOrdering: boolean;
}

export interface EngineTimeouts {
  searchPhase: number;
  downloadPhase: number;
  importPhase: number;
  peerUnresponsive: number;
  queueWaitActivePeer: number;
  queueWaitIdlePeer: number;
}

export interface SlskdCardProps {
  initial: {
    source: DownloadSourcesConfig["slskd"];
    connection: { apiUrl: string; apiKey: string; bannedUsers: string[] };
    search: SlskdEngineSearch;
    timeouts: EngineTimeouts;
  };
}

export type IntegrationStatusTone = "success" | "danger" | "muted";

export interface AcoustidAttention {
  tone: "warning" | "danger";
  message: ParseKeys<"settings">;
}

export interface IntegrationStatusProps {
  status: IntegrationHealth;
  message?: string;
  messageCode?: ParseKeys<"health">;
  messageParams?: Record<string, string>;
}

export interface IntegrationStatusBadgeProps extends IntegrationStatusProps {
  labels: Record<IntegrationHealth, string>;
}

export interface LidarrCardProps {
  initial: { url: string; apiKey: string };
}

export interface EnrichmentCardProps {
  initial: ConnectionsEnrichment;
}

export type SourceChainSelection = DownloadSourceKey | "lidarr";

export type PlaybackChainSelection = "local" | PlaybackServerKey;

export interface YtdlpCardProps {
  initial: DownloadSourcesConfig;
}

export interface UsenetCardProps {
  initial: DownloadSourcesConfig;
}

export interface ArchiveCardProps {
  initial: DownloadSourcesConfig;
}

export interface SoundcloudCardProps {
  initial: DownloadSourcesConfig;
}

export interface SubsonicSourceCardProps {
  initial: DownloadSourcesConfig;
}

export type SubsonicSourceTestOutcome = RouterOutputs["settings"]["testSubsonicSource"]["outcome"];

export interface TorrentCardProps {
  initial: DownloadSourcesConfig;
}

type TorrentTestReport = RouterOutputs["settings"]["testTorrentSource"];
export type TorrentIndexerOutcome = TorrentTestReport["indexer"];
export type TorrentClientOutcome = TorrentTestReport["client"];
export type TorrentTestWarning = TorrentTestReport["warnings"][number];

type RemoteMediaSearchField = "searchResults" | "maxDurationDeltaSec" | "searchTimeout";

export interface RemoteMediaSearchRowsProps {
  section: "ytdlp" | "soundcloud";
  values: Pick<DownloadSourcesConfig["soundcloud"], RemoteMediaSearchField>;
  onFieldChange: (field: RemoteMediaSearchField, value: number) => void;
}

export interface SpotifySourceCardProps {
  spotify: ConnectionsSpotify;
}

export type ServerTestOutcome = "ok" | "unauthorized" | "failed";

interface NavidromeConnection {
  url: string;
  username: string;
  password: string;
  playlistSync: boolean;
}

interface JellyfinConnection {
  url: string;
  apiKey: string;
  playlistSync: boolean;
}

export interface MediaServerPlaylistSyncRowProps {
  server: string;
  connected: boolean;
  playlistSync: boolean;
  onChange: (value: boolean) => void;
}

export interface NavidromeCardProps {
  initial: NavidromeConnection;
}

export interface JellyfinCardProps {
  initial: JellyfinConnection;
}

export interface LibrarySyncCardProps {
  initial: { syncIntervalMinutes: number };
}

export interface MediaServersSectionProps {
  settings: Pick<ServerSettings, "connections" | "engine" | "formatting">;
}
