import { PlaylistVisibility } from "@api/__generated__/types";

import type { SocialLink } from "./components/DetailHero/types";
import type { TracklistTrack } from "./components/Tracklist/types";

export const MINI_HEADER_SCROLL_THRESHOLD = 150;

export const ESCAPE_REVERTS_SELECTOR = "[data-escape-reverts]";

export const DISCOVER_ROUTE = "/";

export const SEARCH_ROUTE = "/search";

export const PLAYS_MILLION = 1_000_000;

export const PLAYS_HUNDRED_K = 100_000;

export const EMPTY_SOCIALS: SocialLink[] = [];

export const ARTIST_SHOWS_PREVIEW = 3;

export const ARTIST_SHOWS_SECTION_ID = "artist-shows";

export const EMPTY_GENRES: string[] = [];

export const EMPTY_TRACKS: TracklistTrack[] = [];

export const PLAYLIST_VISIBILITY_OPTIONS: readonly PlaylistVisibility[] = [
  PlaylistVisibility.enum.private,
  PlaylistVisibility.enum.shared,
];

export const MISSING_CATALOG_IDS: ReadonlySet<string> = new Set(["", "0"]);

export const HOLDINGS_SHOWN = 8;

export const ARTIST_TYPE_LABEL_KEYS = {
  human: "details.typeValue.soloArtist",
  "musical group": "details.typeValue.band",
} as const;
