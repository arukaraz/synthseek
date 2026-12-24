import type { MusicTrack } from "@api/__generated__/types";
import { EMPTY_NEVER } from "@features/discover/components/NeverInclude/constants";
import { neverEntries, withNever } from "@features/discover/components/NeverInclude/helpers";
import type { NeverEntry } from "@features/discover/components/NeverInclude/types";
import { ruleListOf, ruleText } from "@features/discover/components/WidgetWorkshop/helpers";
import { cadenceText, nextRunText } from "@features/discover/components/WidgetWorkshop/PlaylistSteps/helpers";
import { DEFAULT_PLAYLIST_SET } from "@features/discover/constants";
import type { RemovedPlaylistTrack } from "@hooks/api/mutations/playlists/types";
import type { PlaylistDetail, PlaylistSmartDefinition, SmartRuleInput } from "@hooks/api/queries/playlists/types";
import type { HouseholdMember, PlaylistSetQuery, SetGrammar, SetSlot } from "@hooks/api/queries/widgets/types";
import i18n from "@locale";

import { isRemovableTrack } from "../../helpers";
import { CURRENT_ROW_ATTR, DRAGGING_ROW_ATTR, NEW_PLAYLIST_SLOT_ID, ROW_ID_ATTR } from "./constants";
import type { MemberRowKey, NewPlaylistInitial, SearchCandidate, WorkshopFact, WorkshopTrack } from "./types";

const MS_PER_MINUTE = 60_000;

export function rowMarks(id: string, current: boolean, dragging: boolean): Record<string, string> {
  return {
    [ROW_ID_ATTR]: id,
    ...(current ? { [CURRENT_ROW_ATTR]: "" } : {}),
    ...(dragging ? { [DRAGGING_ROW_ATTR]: "" } : {}),
  };
}

export function lastAdded(before: ReadonlySet<string>, ids: readonly string[]): string | null {
  for (let index = ids.length - 1; index >= 0; index -= 1) {
    const id = ids[index];
    if (id !== undefined && !before.has(id)) return id;
  }
  return null;
}

export function arrangeTracks(tracks: readonly WorkshopTrack[], order: readonly string[] | null): WorkshopTrack[] {
  if (order === null) return [...tracks];
  const byId = new Map(tracks.map((track) => [track.requestId, track]));
  const placed = new Set<string>();
  const arranged: WorkshopTrack[] = [];
  for (const id of order) {
    const track = byId.get(id);
    if (track === undefined || placed.has(id)) continue;
    placed.add(id);
    arranged.push(track);
  }
  for (const track of tracks) {
    if (!placed.has(track.requestId)) arranged.push(track);
  }
  return arranged;
}

export function sameOrder(first: readonly string[], second: readonly string[]): boolean {
  return first.length === second.length && first.every((id, index) => second[index] === id);
}

export function nudged(order: readonly string[], id: string, delta: number): string[] {
  const from = order.indexOf(id);
  const to = from + delta;
  if (from === -1 || to < 0 || to >= order.length) return [...order];
  const next = [...order];
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}

export function gathered(order: readonly string[], picked: ReadonlySet<string>, edge: "top" | "bottom"): string[] {
  const chosen = order.filter((id) => picked.has(id));
  const rest = order.filter((id) => !picked.has(id));
  return edge === "top" ? [...chosen, ...rest] : [...rest, ...chosen];
}

export function removalsOf(ordered: readonly WorkshopTrack[], picked: ReadonlySet<string>): RemovedPlaylistTrack[] {
  const removed: RemovedPlaylistTrack[] = [];
  ordered.forEach((track, position) => {
    if (picked.has(track.requestId) && isRemovableTrack(track)) {
      removed.push({ trackId: track.requestId, position, title: track.title });
    }
  });
  return removed;
}

export function totalMinutes(tracks: readonly WorkshopTrack[]): number {
  return Math.round(tracks.reduce((total, track) => total + track.durationMs, 0) / MS_PER_MINUTE);
}

export function searchCandidates(
  results: readonly MusicTrack[],
  owned: readonly { id: string; external_id: string }[],
  listed: { requestIds: ReadonlySet<string>; externalIds: ReadonlySet<string> }
): SearchCandidate[] {
  const libraryIds = new Map(owned.map((track) => [track.external_id, track.id]));
  return results.flatMap((item) => {
    const requestId = libraryIds.get(item.id) ?? null;
    if (listed.externalIds.has(item.id) || (requestId !== null && listed.requestIds.has(requestId))) return [];
    return [
      {
        item,
        track: {
          externalId: item.id,
          title: item.title,
          artist: item.artist,
          durationMs: item.duration_ms,
          trackNumber: item.track_number,
          discNumber: item.disc_number,
          isrc: item.isrc,
          album: { externalId: item.album.id },
          requestId,
        },
      },
    ];
  });
}

export function draftRow(candidate: SearchCandidate, requestId: string): WorkshopTrack {
  const { item, track } = candidate;
  return {
    externalId: track.externalId,
    title: track.title,
    artist: track.artist,
    artistExternalId: item.artists[0]?.id ?? null,
    durationMs: track.durationMs,
    trackNumber: track.trackNumber,
    discNumber: track.discNumber,
    plays: null,
    hasPreview: item.preview_url !== null,
    album: { externalId: item.album.id, name: item.album.name, cover: item.album.images[0]?.url ?? null },
    inLibrary: track.requestId !== null,
    requestId,
    slskd_request_id: null,
    status: null,
    failureReason: null,
    extra: false,
  };
}

export function banTrack(set: PlaylistSetQuery, requestId: string, grammar: SetGrammar): PlaylistSetQuery {
  const never = set.never ?? EMPTY_NEVER;
  return { ...set, never: withNever(never, { kind: "track", value: requestId }, grammar.limits.neverMax) };
}

export function smartSetFacts(set: PlaylistSetQuery, nextRunAt: Date | string | null): WorkshopFact[] {
  return [
    { label: i18n.t("contentDetail:workshop.details.refreshes"), value: cadenceText(set.refresh) },
    { label: i18n.t("contentDetail:workshop.details.nextRefresh"), value: nextRunText(nextRunAt) },
  ];
}

function outsideSummary(outside: PlaylistSetQuery["outside"]): string {
  if (outside.mode === "library") return i18n.t("widgets:set.outsideModes.library");
  if (outside.mode === "suggest") return i18n.t("contentDetail:workshop.member.suggest", { share: outside.share });
  const download = i18n.t("contentDetail:workshop.member.download", { share: outside.share });
  if (outside.expireWeeks === null) return download;
  const rating =
    outside.keepRating === null
      ? i18n.t("contentDetail:workshop.member.ratingKeepsNone")
      : i18n.t("contentDetail:workshop.member.ratingKeeps", { count: outside.keepRating ?? 1 });
  return [download, i18n.t("contentDetail:workshop.member.expire", { count: outside.expireWeeks, rating })].join(" ");
}

export function memberSummary(
  member: Extract<PlaylistSmartDefinition, { kind: "member" }>,
  people: readonly HouseholdMember[],
  labelOf: (entry: NeverEntry) => string
): WorkshopFact[] {
  const { set } = member;
  const { list, mode } = ruleListOf(set.rules);
  const joiner = i18n.t(mode === "all" ? "widgets:readback.and" : "widgets:readback.or");
  const never = neverEntries(set.never ?? EMPTY_NEVER).map(labelOf);
  const row = (key: MemberRowKey, value: string) => ({
    label: i18n.t(`contentDetail:workshop.member.rows.${key}`),
    value,
  });
  return [
    row("lists", set.mix.distinct ? i18n.t("widgets:set.distinct") : i18n.t("contentDetail:workshop.member.repeats")),
    row(
      "where",
      list.length === 0
        ? i18n.t("contentDetail:workshop.member.noRules")
        : list.map((rule) => ruleText(rule, people, [])).join(joiner)
    ),
    row(
      "mix",
      i18n.t("contentDetail:workshop.member.mix", {
        length: i18n.t(`widgets:readback.length_${set.mix.length.by}`, { value: set.mix.length.value }),
        order: i18n.t(`widgets:readback.order_${set.mix.order}`),
      })
    ),
    row("refresh", cadenceText(set.refresh)),
    row("onRefresh", i18n.t(`widgets:readback.onRefresh_${set.onRefresh.mode}`, { count: set.onRefresh.keep })),
    row("outside", outsideSummary(set.outside)),
    row("never", never.length === 0 ? i18n.t("contentDetail:workshop.member.nothing") : never.join(", ")),
  ];
}

export function recipeFacts(rule: SmartRuleInput): WorkshopFact[] {
  return [
    {
      label: i18n.t("contentDetail:workshop.details.refreshes"),
      value: i18n.t(`contentDetail:workshop.details.cadence.${rule.refresh}`),
    },
    {
      label: i18n.t("contentDetail:workshop.details.madeWith"),
      value: i18n.t("contentDetail:workshop.details.madeWithRecipe"),
    },
  ];
}

export function ignoreEvent(): undefined {
  return undefined;
}

function newSet(timeZone: string): PlaylistSetQuery {
  return {
    ...DEFAULT_PLAYLIST_SET,
    slots: [
      {
        id: NEW_PLAYLIST_SLOT_ID,
        origin: "genre",
        param: "top:1",
        name: "",
        label: i18n.t("widgets:set.top.genre", { rank: 1 }),
        pinned: false,
      },
    ],
    refresh: { ...DEFAULT_PLAYLIST_SET.refresh, every: "daily", timeZone },
  };
}

export function newPlaylistInitial(timeZone: string): NewPlaylistInitial {
  return {
    type: "manual",
    name: "",
    description: "",
    visibility: "private",
    origin: null,
    cloned: false,
    tracks: [],
    set: newSet(timeZone),
    rule: null,
  };
}

export function cloneInitial(source: PlaylistDetail, timeZone: string): NewPlaylistInitial {
  const smart = source.smart;
  const slot = smart?.kind === "member" ? smart.set.slots.find((entry) => entry.id === smart.slotId) : undefined;
  const set = smart?.kind === "set" ? smart.set : smart?.kind === "member" && slot ? memberSet(smart.set, slot) : null;
  return {
    type: smart ? "smart" : "manual",
    name: i18n.t("contentDetail:workshop.cloneName", { name: source.name }),
    description: source.description ?? "",
    visibility: source.visibility,
    origin: i18n.t("contentDetail:workshop.clonedFrom", { name: source.name }),
    cloned: true,
    tracks: smart ? [] : workshopTracks(source.tracks),
    set: set ?? newSet(timeZone),
    rule: smart?.kind === "recipe" ? smart.rule : null,
  };
}

export function memberSet(set: PlaylistSetQuery, slot: SetSlot): PlaylistSetQuery {
  return { ...set, slots: [slot] };
}

export function workshopTracks<TTrack extends { requestId: string | null }>(
  tracks: readonly TTrack[]
): (TTrack & { requestId: string })[] {
  return tracks.filter((track): track is TTrack & { requestId: string } => track.requestId !== null);
}
