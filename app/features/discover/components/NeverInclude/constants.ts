import { Disc3, Music, Star, Tags, User } from "lucide-react";

import type { SetVeto } from "@hooks/api/queries/widgets/types";

import type { SetNeverList } from "../WidgetWorkshop/PlaylistSteps/types";
import type { NeverKind } from "./types";

export const EMPTY_VETO: SetVeto = { artists: [], tracks: [], noTaste: [] };

export const VETO_MENU_LIMIT = 30;

export const VETO_SEARCH_DEBOUNCE_MS = 250;

export const EMPTY_NEVER: SetNeverList = { artists: [], tracks: [], albums: [], genres: [], maxRating: null };

export const NEVER_KINDS = ["artist", "track", "album", "genre", "rating"] as const;

export const NEVER_KIND_ICONS = { artist: User, track: Music, album: Disc3, genre: Tags, rating: Star };

export const NEVER_LIST_OF: Record<Exclude<NeverKind, "rating">, "artists" | "tracks" | "albums" | "genres"> = {
  artist: "artists",
  track: "tracks",
  album: "albums",
  genre: "genres",
};
