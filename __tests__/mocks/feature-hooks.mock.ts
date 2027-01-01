import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter, PublicUser } from "@api/__generated__/types";
import { DEFAULT_ACCESSIBILITY } from "@modules/accessibility";

import { createMockMutation, createMockQuery } from "./trpc.mock";
import type { MockMutationResult, MockQueryResult } from "./trpc.mock";

type RouterOutputs = inferRouterOutputs<AppRouter>;

type SettingsOutput = RouterOutputs["settings"]["get"];
type UsersOutput = RouterOutputs["users"]["list"];
type JobsOutput = RouterOutputs["jobs"]["list"];
type LogTailOutput = RouterOutputs["logs"]["tail"];
type LogStatusOutput = RouterOutputs["logs"]["status"];
type ApiKeysOutput = RouterOutputs["apiKeys"]["list"];
type SlskdStatusOutput = RouterOutputs["settings"]["slskdStatus"];
type LidarrStatusOutput = RouterOutputs["settings"]["lidarrStatus"];
type SpotifyConnectionOutput = RouterOutputs["librarySource"]["spotify"]["getConnectionStatus"];
type LibrarySourceItemsOutput = RouterOutputs["librarySource"]["provider"]["items"];
type LibrarySubscriptionOutput = RouterOutputs["librarySource"]["subscription"]["get"];
type ImportPreviewOutput = RouterOutputs["portability"]["previewImport"];

export function createMockSettings(overrides: Partial<SettingsOutput> = {}): SettingsOutput {
  return {
    connections: {
      slskd: { apiUrl: "", apiKey: "", bannedUsers: [] },
      plex: { url: "", token: "" },
      lidarr: { url: "", apiKey: "" },
      navidrome: { url: "", username: "", password: "", playlistSync: false },
      jellyfin: { url: "", apiKey: "", playlistSync: false },
      enrichment: {
        lastfmApiKey: "",
        lastfmApiSecret: "",
        fanartApiKey: "",
        songlinkApiKey: "",
        acoustidApiKey: "",
        acoustidUserKey: "",
        musicbrainzEmail: "",
        discogsToken: "",
        ticketmasterApiKey: "",
      },
      spotify: { enabled: false, clientId: "", publicBaseUrl: "" },
      oidc: {
        enabled: false,
        issuerUrl: "",
        clientId: "",
        clientSecret: "",
        scopes: "openid profile email",
        buttonLabel: "",
        lastTestPassedAt: null,
        providerFirst: false,
        autoRedirect: false,
      },
    },
    engine: {
      queue: { maxSize: 100, maxConcurrentSearches: 3, maxPendingImports: 5 },
      search: {
        maxPeerAttempts: 5,
        maxVariations: 3,
        historyCleanupEnabled: true,
        maxHistorySearches: 50,
        banAfterFailedAttempts: 3,
        strictTierOrdering: false,
      },
      timeouts: {
        searchPhase: 60,
        downloadPhase: 600,
        importPhase: 120,
        peerUnresponsive: 30,
        queueWaitActivePeer: 15,
        queueWaitIdlePeer: 30,
      },
      import: { metadataConfidenceThreshold: 0.8, acoustidIdentityGate: true },
      plexBehavior: { libraryScan: true, playlistSync: true },
      playbackSources: { order: ["plex", "navidrome", "jellyfin"] },
      smartSearch: { customMoodKeywords: [] },
      wanted: {
        enabled: false,
        perRunCap: 10,
        maxAttempts: 3,
        timing: {
          notFound: {
            month: { value: 2, unit: "days" },
            quarter: { value: 4, unit: "days" },
            year: { value: 7, unit: "days" },
            older: { value: 14, unit: "days" },
          },
          download: [{ value: 6, unit: "hours" }],
          refused: { steps: [{ value: 1, unit: "days" }], then: { value: 7, unit: "days" }, stopAfter: 6 },
        },
      },
      quality: { upgradeEnabled: false },
      review: { retentionDays: 30 },
    },
    formatting: {
      plexPlaylistUsernameAffix: "prefix",
      plexPlaylistUsernameSeparator: " - ",
    },
    library: {
      syncIntervalMinutes: 60,
      recycleBin: { retentionDays: 30 },
      audioAnalysis: { speed: "background" },
      editions: { content: "explicit", length: "shortest" },
      duplicates: { resolve: "ask" },
    },
    downloadSources: {
      slskd: { enabled: true, priority: 1 },
      ytdlp: { enabled: false, priority: 2, searchResults: 5, maxDurationDeltaSec: 10, searchTimeout: 30 },
      usenet: {
        enabled: false,
        priority: 3,
        indexerUrl: "",
        indexerApiKey: "",
        sabnzbdUrl: "",
        sabnzbdApiKey: "",
        maxSizeMb: 500,
        minAgeHours: 0,
        searchTimeout: 30,
        singleTrackRequests: false,
        stagingRetentionHours: 24,
      },
      archive: {
        enabled: false,
        priority: 20,
        collections: { netlabels: true, etree: false, community: false },
        searchTimeout: 30,
      },
      soundcloud: { enabled: false, priority: 12, searchResults: 15, maxDurationDeltaSec: 10, searchTimeout: 60 },
      subsonic: { enabled: false, priority: 2, url: "", username: "", password: "", apiKey: "", searchTimeout: 30000 },
      torrent: {
        enabled: false,
        priority: 6,
        indexerUrl: "",
        indexerApiKey: "",
        qbittorrentUrl: "",
        qbittorrentUsername: "",
        qbittorrentPassword: "",
        qbittorrentApiKey: "",
        category: "synthseek",
        minSeeders: 1,
        maxSizeMb: 1500,
        searchTimeout: 30000,
        singleTrackRequests: false,
        stagingRetentionHours: 24,
        stallTimeoutMinutes: 30,
        queueTimeoutHours: 24,
      },
    },
    system: {
      wizardCompleted: true,
      migrationCompleted: true,
      instanceId: "instance-001",
      logLevel: "INFO",
      artworkCacheMaxSizeMb: 1024,
      logMaxSizeMb: 50,
      databaseCopiesKept: 10,
    },
    users: { requireApprovalForMembers: false },
    connectApps: { subsonicEnabled: false, subsonicTranscodingEnabled: false },
    quotas: { tracksPerWindow: 0, windowDays: 7, userStorageGb: 0, libraryStorageGb: 0 },
    notifications: { memberNtfyServer: "" },
    privacy: { membersSeeRequests: true, defaultPlaylistVisibility: "shared", nowPlayingEnabled: true },
    signIn: { libraryCovers: false },
    accountProvisioning: { enabled: false },
    ...overrides,
  };
}

export const createMockUseSettings = (
  overrides: Partial<MockQueryResult<SettingsOutput>> = {}
): MockQueryResult<SettingsOutput> => createMockQuery(createMockSettings(), overrides);

type MockUser = UsersOutput[number] & Pick<PublicUser, "accessibility">;

export function createMockUser(overrides: Partial<MockUser> = {}): MockUser {
  return {
    id: "user-001",
    email: "member@example.com",
    username: "member",
    avatar_url: null,
    role: "member",
    language: "en",
    loudnessNormalization: true,
    loudnessPreampDb: 0,
    autoplayEnabled: false,
    shareListening: false,
    playlistVisibility: null,
    showRequestName: true,
    privateSessionUntil: null,
    privateSessionOpen: false,
    privateSessionMinutes: 360,
    playChannels: {
      history: { default: true, private: false },
      scrobble: { default: true, private: false },
      mediaServer: { default: true, private: false },
      nowPlaying: { default: false, private: false },
    },
    accessibility: { ...DEFAULT_ACCESSIBILITY },
    plex_username: null,
    plexLinked: false,
    hasPassword: true,
    created_at: new Date("2024-01-01T00:00:00Z"),
    requestCount: 0,
    isOwner: false,
    isPlexUser: false,
    quotaTracks: null,
    quotaStorageGb: null,
    quota: {
      exempt: false,
      tracks: { limit: null, used: 0, windowDays: 7 },
      storage: { limitBytes: null, storedBytes: 0, pendingBytes: 0 },
    },
    pendingApproval: false,
    signInIdentities: [],
    requestPreset: null,
    ...overrides,
  };
}

export const createMockUseUsers = (
  users: UsersOutput = [createMockUser()],
  overrides: Partial<MockQueryResult<UsersOutput>> = {}
): MockQueryResult<UsersOutput> => createMockQuery(users, overrides);

export function createMockJob(overrides: Partial<JobsOutput[number]> = {}): JobsOutput[number] {
  return {
    id: "library-sync",
    name: "Library Sync",
    description: "Sync the library",
    intervalMs: 3600000,
    enabled: true,
    listed: true,
    running: false,
    canStop: false,
    nextRun: new Date("2024-01-01T01:00:00Z"),
    lastRun: new Date("2024-01-01T00:00:00Z"),
    lastStatus: "success",
    progress: null,
    ...overrides,
  };
}

export const createMockUseJobs = (
  jobs: JobsOutput = [createMockJob()],
  overrides: Partial<MockQueryResult<JobsOutput>> = {}
): MockQueryResult<JobsOutput> => createMockQuery(jobs, overrides);

export function createMockLogEntry(
  overrides: Partial<LogTailOutput["entries"][number]> = {}
): LogTailOutput["entries"][number] {
  return {
    raw: "[INFO] application started",
    level: "INFO",
    requestId: null,
    ...overrides,
  };
}

export const createMockUseLogTail = (
  overrides: Partial<LogTailOutput> = {},
  queryOverrides: Partial<MockQueryResult<LogTailOutput>> = {}
): MockQueryResult<LogTailOutput> =>
  createMockQuery({ file: "synthseek.log", entries: [createMockLogEntry()], ...overrides }, queryOverrides);

export function createMockLogStatus(overrides: Partial<LogStatusOutput> = {}): LogStatusOutput {
  return {
    sizeBytes: 20 * 1024 * 1024,
    largestSegmentBytes: 10 * 1024 * 1024,
    maxSizeBytes: 50 * 1024 * 1024,
    oldestLineAt: new Date(2026, 5, 6, 12),
    trimming: false,
    limit: { minSizeMb: 10, maxSizeMb: 1024, segmentCount: 5 },
    ...overrides,
  };
}

export const createMockUseLogStatus = (
  overrides: Partial<LogStatusOutput> = {},
  queryOverrides: Partial<MockQueryResult<LogStatusOutput>> = {}
): MockQueryResult<LogStatusOutput> => createMockQuery(createMockLogStatus(overrides), queryOverrides);

export function createMockApiKey(overrides: Partial<ApiKeysOutput[number]> = {}): ApiKeysOutput[number] {
  return {
    id: "key-001",
    name: "CLI key",
    prefix: "ssk_abcd",
    scopes: ["mcp"],
    last_used_at: null,
    created_at: new Date("2024-01-01T00:00:00Z"),
    ...overrides,
  };
}

export const createMockUseApiKeys = (
  keys: ApiKeysOutput = [createMockApiKey()],
  overrides: Partial<MockQueryResult<ApiKeysOutput>> = {}
): MockQueryResult<ApiKeysOutput> => createMockQuery(keys, overrides);

export const createMockUseSlskdStatus = (
  overrides: Partial<SlskdStatusOutput> = {},
  queryOverrides: Partial<MockQueryResult<SlskdStatusOutput>> = {}
): MockQueryResult<SlskdStatusOutput> =>
  createMockQuery({ configured: true, status: "healthy", ...overrides }, queryOverrides);

export const createMockUseLidarrStatus = (
  overrides: Partial<LidarrStatusOutput> = {},
  queryOverrides: Partial<MockQueryResult<LidarrStatusOutput>> = {}
): MockQueryResult<LidarrStatusOutput> =>
  createMockQuery({ configured: true, status: "healthy", ...overrides }, queryOverrides);

export const createMockUseSpotifyConnectionStatus = (
  overrides: Partial<SpotifyConnectionOutput> = {},
  queryOverrides: Partial<MockQueryResult<SpotifyConnectionOutput>> = {}
): MockQueryResult<SpotifyConnectionOutput> =>
  createMockQuery(
    {
      connected: false,
      pending: false,
      needsReconnect: false,
      externalUsername: null,
      externalUserId: null,
      scopes: [],
      expiresAt: null,
      ...overrides,
    },
    queryOverrides
  );

export function createMockLibraryItem(
  overrides: Partial<LibrarySourceItemsOutput[number]> = {}
): LibrarySourceItemsOutput[number] {
  return {
    id: "library-item-001",
    type: "playlist",
    name: "Test Playlist",
    subtitle: "12 tracks",
    image: null,
    totalTracks: 12,
    externalUrl: "https://open.spotify.com/playlist/library-item-001",
    imported: false,
    syncEnabled: false,
    lastSyncedAt: null,
    localId: null,
    contentsWithheld: false,
    ...overrides,
  };
}

export const createMockUseLibrarySubscription = (
  data: LibrarySubscriptionOutput = null,
  overrides: Partial<MockQueryResult<LibrarySubscriptionOutput>> = {}
): MockQueryResult<LibrarySubscriptionOutput> => createMockQuery(data, overrides);

export function createMockImportPreview(overrides: Partial<ImportPreviewOutput> = {}): ImportPreviewOutput {
  return {
    collections: [
      {
        name: "Imported Playlist",
        type: "playlist",
        total: 2,
        matched: 1,
        unmatched: 1,
        alreadyInLibrary: 0,
        tracks: [
          {
            title: "Matched Track",
            artist: "Test Artist",
            image: null,
            durationMs: 180000,
            matched: true,
            kept: false,
            alreadyInLibrary: false,
            method: "isrc",
          },
          {
            title: "Unmatched Track",
            artist: "Other Artist",
            image: null,
            durationMs: 200000,
            matched: false,
            kept: false,
            alreadyInLibrary: false,
            method: "none",
          },
        ],
      },
    ],
    ...overrides,
  };
}

export const createMockImportPreviewMutation = (
  data: ImportPreviewOutput | undefined = undefined,
  overrides: Partial<MockMutationResult> = {}
): MockMutationResult & { data: ImportPreviewOutput | undefined } => ({
  ...createMockMutation(overrides),
  data,
});
