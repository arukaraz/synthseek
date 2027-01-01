import type { inferRouterOutputs } from "@trpc/server";

import type { AppRouter, DownloadSourceKey } from "@api/__generated__/types";

type DownloadSourcesAvailability = inferRouterOutputs<AppRouter>["settings"]["downloadSourcesAvailability"];

export function createDownloadSourcesAvailability(
  enabled: readonly DownloadSourceKey[] = [],
  overrides: Partial<DownloadSourcesAvailability> = {}
): DownloadSourcesAvailability {
  const anyFormat = (key: DownloadSourceKey, allowsSingleTracks: boolean) => ({
    enabled: enabled.includes(key),
    allowsSingleTracks,
    onlyFormats: null,
  });
  return {
    slskd: anyFormat("slskd", true),
    ytdlp: { enabled: enabled.includes("ytdlp"), allowsSingleTracks: true, onlyFormats: ["m4a", "aac"] },
    usenet: anyFormat("usenet", false),
    archive: anyFormat("archive", true),
    soundcloud: anyFormat("soundcloud", true),
    subsonic: anyFormat("subsonic", true),
    torrent: anyFormat("torrent", false),
    ...overrides,
  };
}
