import type { WantedTiming } from "../../types";

export const WANTED_TIMING_DEFAULTS: WantedTiming = {
  notFound: {
    month: { value: 2, unit: "days" },
    quarter: { value: 4, unit: "days" },
    year: { value: 7, unit: "days" },
    older: { value: 14, unit: "days" },
  },
  download: [
    { value: 6, unit: "hours" },
    { value: 24, unit: "hours" },
  ],
  refused: {
    steps: [
      { value: 1, unit: "days" },
      { value: 3, unit: "days" },
    ],
    then: { value: 7, unit: "days" },
    stopAfter: 6,
  },
};

export const ENGINE_DEFAULTS = {
  queue: {
    maxSize: 1000,
    maxConcurrentSearches: 3,
    maxPendingImports: 6,
  },
  search: {
    maxPeerAttempts: 15,
    maxVariations: 6,
    historyCleanupEnabled: true,
    maxHistorySearches: 30,
    banAfterFailedAttempts: 0,
    strictTierOrdering: false,
  },
  timeouts: {
    searchPhase: 15000,
    downloadPhase: 1200000,
    importPhase: 300000,
    peerUnresponsive: 120000,
    queueWaitActivePeer: 480000,
    queueWaitIdlePeer: 720000,
  },
  import: {
    metadataConfidenceThreshold: 50,
    acoustidIdentityGate: true,
  },
  smartSearch: {
    customMoodKeywords: [] as string[],
  },
  wanted: {
    enabled: false,
    perRunCap: 10,
    maxAttempts: 8,
    timing: WANTED_TIMING_DEFAULTS,
  },
  quality: {
    upgradeEnabled: true,
  },
} as const;
