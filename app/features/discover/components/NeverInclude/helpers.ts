import type { SetNeverList } from "../WidgetWorkshop/PlaylistSteps/types";
import { NEVER_LIST_OF } from "./constants";
import type { NeverEntry, NeverKind } from "./types";

export function neverCount(never: SetNeverList): number {
  const lists = never.artists.length + never.tracks.length + never.albums.length + never.genres.length;
  return lists + (never.maxRating === null ? 0 : 1);
}

export function neverEntries(never: SetNeverList): NeverEntry[] {
  const named = (kind: NeverKind, values: readonly string[]) => values.map((value) => ({ kind, value }));
  return [
    ...named("artist", never.artists),
    ...named("track", never.tracks),
    ...named("album", never.albums),
    ...named("genre", never.genres),
    ...(never.maxRating === null ? [] : [{ kind: "rating" as const, value: String(never.maxRating) }]),
  ];
}

export function hasNever(never: SetNeverList, entry: NeverEntry): boolean {
  if (entry.kind === "rating") return never.maxRating === Number(entry.value);
  return never[NEVER_LIST_OF[entry.kind]].includes(entry.value);
}

export function withNever(never: SetNeverList, entry: NeverEntry, max: number): SetNeverList {
  if (entry.kind === "rating") return { ...never, maxRating: Number(entry.value) };
  const list = NEVER_LIST_OF[entry.kind];
  if (never[list].includes(entry.value) || never[list].length >= max) return never;
  return { ...never, [list]: [...never[list], entry.value] };
}

export function withoutNever(never: SetNeverList, entry: NeverEntry): SetNeverList {
  if (entry.kind === "rating") return { ...never, maxRating: null };
  const list = NEVER_LIST_OF[entry.kind];
  return { ...never, [list]: never[list].filter((value) => value !== entry.value) };
}

export function mergedNever(never: SetNeverList, source: SetNeverList, max: number): SetNeverList {
  const merged = neverEntries(source)
    .filter((entry) => entry.kind !== "rating")
    .reduce((current, entry) => withNever(current, entry, max), never);
  const ratings = [never.maxRating, source.maxRating].filter((rating) => rating !== null);
  return { ...merged, maxRating: ratings.length > 0 ? Math.max(...ratings) : null };
}
