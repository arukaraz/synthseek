import i18n from "@locale";

import type { SelectMenuOption } from "@components/ui/SelectMenu";
import { COUNTRIES } from "@utils/countries";
import { formatCompactCount } from "@utils/formatters";
import { matchesTerms, searchTerms } from "@utils/search";
import type {
  FeedQuery,
  HouseholdMember,
  RecipeQuery,
  RecapPeriod,
  RecapQuery,
  WidgetBlock,
  WidgetCatalog,
  WidgetDraft,
  WidgetGrammar,
  WidgetPreset,
  WidgetQuery,
  WidgetShape,
} from "@hooks/api/queries/widgets/types";

import { acceptedBlocks, suggestBlocks } from "../CustomWidget/helpers";
import type { BlockSuggestionInput } from "../CustomWidget/types";
import { lockedBlockSize } from "../ExploreBoard/helpers";
import { percentOf } from "../helpers";
import {
  ANY_COUNTRY,
  DAILY_YEAR_MIN_DAYS,
  DEFAULT_DAYS,
  DEFAULT_FEED_SEED,
  DEFAULT_FRESH_RELEASE_DAYS,
  DEFAULT_FRESH_RELEASE_WINDOW,
  DEFAULT_LASTFM_PERIOD,
  DEFAULT_LISTENBRAINZ_RANGE,
  DEFAULT_CURATED_FEED,
  DEFAULT_EVENTS_DAYS,
  DEFAULT_FEED_SHAPE,
  DEFAULT_FOLLOW_RELEASE_DAYS,
  DEFAULT_FOLLOW_WINDOW,
  DEFAULT_LIDARR_CALENDAR_DAYS,
  DEFAULT_LISTENBRAINZ_PLAYLIST,
  DEFAULT_MEDIA_SERVER,
  DEFAULT_NEWS_URL,
  DEFAULT_RULES,
  MONTH_DAYS,
  MONTH_NAME_REFERENCE_YEAR,
  NAMED_PERIOD_DAYS,
  NO_ROTATION,
  PLAYLIST_SET_BLOCKS,
  PLAYLIST_SET_SHAPE,
  YEAR_DAYS,
} from "./constants";
import type {
  CatalogFeedSource,
  FeedBase,
  FeedDefaults,
  FeedSeed,
  FeedSeedKind,
  FeedSource,
  GrammarSubject,
  MediaServer,
  PickRotation,
  PreviewRefreshInput,
  RecipeMeasure,
  RecapNamedPeriod,
  RecipeSubject,
  RecipeTime,
  RuleChoice,
  RuleField,
  RuleList,
  RuleMode,
  TimeMode,
  ViewChoice,
  WidgetKind,
  WidgetRule,
  WidgetRules,
} from "./types";

export function recipeShapeOf(recipe: RecipeQuery, grammar: WidgetGrammar): WidgetShape {
  if (recipe.groupBy !== undefined) return grammar.groupByShapes[recipe.groupBy];
  const shapes = grammar.subjectShapes[recipe.subject];
  return recipe.pick.limit === grammar.pick.limitMin ? shapes.single : shapes.many;
}

function queryShapeOf(query: WidgetQuery, catalog: WidgetCatalog, grammar: WidgetGrammar): WidgetShape {
  switch (query.type) {
    case "recipe":
      return recipeShapeOf(query, grammar);
    case "feed":
      return feedSourceOf(catalog, query.source)?.shape ?? DEFAULT_FEED_SHAPE;
    case "recap":
      return catalog.recap.shape;
    case "playlists":
      return PLAYLIST_SET_SHAPE;
  }
}

export function webUrlOf(text: string): string | null {
  const trimmed = text.trim();
  if (!URL.canParse(trimmed)) return null;
  const { protocol } = new URL(trimmed);
  return protocol === "http:" || protocol === "https:" ? trimmed : null;
}

export function listsTracksOf(query: WidgetQuery): boolean {
  return query.type === "recipe" && query.subject === "tracks" && query.groupBy === undefined;
}

export function withFittingPlaylist(draft: WidgetDraft): WidgetDraft {
  return draft.playlist && !listsTracksOf(draft.query) ? { ...draft, playlist: null } : draft;
}

export function kindOf(query: WidgetQuery): WidgetKind {
  return query.type === "feed" ? "feed" : "recipe";
}

export function recapPeriodFrom(time: RecipeTime, periods: readonly RecapNamedPeriod[]): RecapPeriod {
  if (time.mode === "absolute") return time;
  const [first = "thisYear"] = periods;
  const named = time.mode === "named" ? periods.find((period) => period === time.value) : undefined;
  return { mode: "named", value: named ?? first };
}

export function recapReadbackOf(recap: RecapQuery): string {
  return i18n.t("widgets:readback.recap", { time: timeText(recap.period) });
}

export function rotationChoicesOf(grammar: WidgetGrammar): PickRotation[] {
  return [NO_ROTATION, ...grammar.pick.rotations];
}

function comparesOf(query: WidgetQuery): boolean {
  return query.type === "recipe" && query.compare === "previous";
}

function windowDaysOf(time: RecipeTime): number {
  switch (time.mode) {
    case "relative":
    case "sameLastYear":
      return time.days;
    case "named":
      return NAMED_PERIOD_DAYS[time.value];
    case "absolute":
      return time.month === undefined ? YEAR_DAYS : MONTH_DAYS;
  }
}

export function dailyYearOf(query: WidgetQuery): boolean {
  return query.type === "recipe" && query.groupBy === "day" && windowDaysOf(query.time) >= DAILY_YEAR_MIN_DAYS;
}

function numericOf(query: WidgetQuery, grammar: WidgetGrammar): boolean {
  return query.type === "recipe" && grammar.numericMeasures.includes(query.measure);
}

function suggestionInputOf(query: WidgetQuery, catalog: WidgetCatalog, grammar: WidgetGrammar): BlockSuggestionInput {
  return {
    shape: queryShapeOf(query, catalog, grammar),
    compare: comparesOf(query),
    numeric: numericOf(query, grammar),
    dailyYear: dailyYearOf(query),
  };
}

export function fittingBlocksOf(query: WidgetQuery, catalog: WidgetCatalog, grammar: WidgetGrammar): WidgetBlock[] {
  if (query.type === "playlists") return [...PLAYLIST_SET_BLOCKS];
  return suggestBlocks(catalog.blocks, suggestionInputOf(query, catalog, grammar));
}

function acceptedBlocksOf(query: WidgetQuery, catalog: WidgetCatalog, grammar: WidgetGrammar): WidgetBlock[] {
  return acceptedBlocks(catalog.blocks, suggestionInputOf(query, catalog, grammar));
}

export function reachableBlocksOf(query: WidgetQuery, catalog: WidgetCatalog, grammar: WidgetGrammar): WidgetBlock[] {
  if (query.type === "playlists") return [...PLAYLIST_SET_BLOCKS];
  const input = suggestionInputOf(query, catalog, grammar);
  return acceptedBlocks(catalog.blocks, { ...input, compare: query.type === "recipe" });
}

export function withBlock(draft: WidgetDraft, block: WidgetBlock, catalog: WidgetCatalog): WidgetDraft {
  const needsCompare = catalog.blocks.find((entry) => entry.key === block)?.needsCompare ?? false;
  const view = { ...draft.view, block };
  if (!needsCompare || draft.query.type !== "recipe") return { ...draft, view };
  return { ...draft, view, query: { ...draft.query, compare: "previous" } };
}

export function withFittingView(draft: WidgetDraft, catalog: WidgetCatalog, grammar: WidgetGrammar): WidgetDraft {
  if (acceptedBlocksOf(draft.query, catalog, grammar).includes(draft.view.block)) return withLockedSize(draft);
  const [first] = fittingBlocksOf(draft.query, catalog, grammar);
  return withLockedSize(first ? { ...draft, view: { ...draft.view, block: first } } : draft);
}

export function withLockedSize(draft: WidgetDraft): WidgetDraft {
  const locked = lockedBlockSize(draft.view.block);
  return locked === undefined || locked === draft.defaultSize ? draft : { ...draft, defaultSize: locked };
}

export function grammarSubjectOf(grammar: WidgetGrammar, subject: RecipeSubject): GrammarSubject | undefined {
  return grammar.subjects.find((entry) => entry.key === subject);
}

export function ruleListOf(rules: WidgetRules | undefined): RuleList {
  if (rules?.any) return { mode: "any", list: rules.any };
  return { mode: "all", list: rules?.all ?? [] };
}

export function rulesFrom(mode: RuleMode, list: readonly WidgetRule[]): WidgetRules | undefined {
  if (list.length === 0) return undefined;
  return mode === "all" ? { all: [...list] } : { any: [...list] };
}

export function ruleFieldsOf(grammar: WidgetGrammar, subject: RecipeSubject): RuleField[] {
  return grammarSubjectOf(grammar, subject)?.rules.map((rule) => rule.field) ?? [];
}

export function canGroupBy(grammar: WidgetGrammar, recipe: RecipeQuery): boolean {
  const entry = grammarSubjectOf(grammar, recipe.subject);
  return (entry?.groupBy.length ?? 0) > 0 && grammar.groupByMeasures.includes(recipe.measure);
}

function reconciled(recipe: RecipeQuery, grammar: WidgetGrammar): RecipeQuery {
  const fields = ruleFieldsOf(grammar, recipe.subject);
  const { mode, list } = ruleListOf(recipe.rules);
  return {
    ...recipe,
    rules: rulesFrom(
      mode,
      list.filter((rule) => fields.includes(rule.field))
    ),
    groupBy: canGroupBy(grammar, recipe) ? recipe.groupBy : undefined,
    compare: recipe.measure === "rankDelta" ? "previous" : recipe.compare,
    pick: { ...recipe.pick, by: recipe.pick.by === "name" ? "name" : recipe.measure },
  };
}

export function withSubject(recipe: RecipeQuery, subject: RecipeSubject, grammar: WidgetGrammar): RecipeQuery {
  const measures = grammarSubjectOf(grammar, subject)?.measures ?? [];
  const measure = measures.includes(recipe.measure) ? recipe.measure : (measures[0] ?? recipe.measure);
  return reconciled({ ...recipe, subject, measure }, grammar);
}

export function withMeasure(recipe: RecipeQuery, measure: RecipeMeasure, grammar: WidgetGrammar): RecipeQuery {
  return reconciled({ ...recipe, measure }, grammar);
}

export function timeFor(mode: TimeMode, now: Date): RecipeTime {
  switch (mode) {
    case "relative":
      return { mode, days: DEFAULT_DAYS };
    case "named":
      return { mode, value: "thisMonth" };
    case "absolute":
      return { mode, year: now.getFullYear() };
    case "sameLastYear":
      return { mode, days: DEFAULT_DAYS };
  }
}

export function rotationOf(recipe: RecipeQuery): PickRotation {
  return recipe.pick.random?.rotate ?? NO_ROTATION;
}

export function withRotation(recipe: RecipeQuery, rotation: PickRotation): RecipeQuery {
  return { ...recipe, pick: { ...recipe.pick, random: rotation === NO_ROTATION ? null : { rotate: rotation } } };
}

export function defaultRuleFor(field: RuleField): WidgetRule {
  return DEFAULT_RULES[field];
}

function yesNo(value: boolean): "true" | "false" {
  return value ? "true" : "false";
}

export function personName(value: string, people: readonly HouseholdMember[]): string {
  if (value === "me") return i18n.t("widgets:rules.people.me");
  if (value === "household") return i18n.t("widgets:rules.people.household");
  return people.find((person) => person.id === value)?.name ?? i18n.t("widgets:rules.people.someone");
}

export function ruleText(
  rule: WidgetRule,
  people: readonly HouseholdMember[] = [],
  playlists: readonly RuleChoice[] = []
): string {
  switch (rule.field) {
    case "genreName":
      return i18n.t(`widgets:rules.text.genreName_${rule.op}`, { value: rule.value });
    case "artistName":
      return i18n.t(`widgets:rules.text.artistName_${rule.op}`, { value: rule.value });
    case "inPlaylist":
      return i18n.t(`widgets:rules.text.inPlaylist_${rule.op}`, {
        value: playlists.find((playlist) => playlist.id === rule.value)?.name ?? rule.value,
      });
    case "addedInLast":
      return i18n.t("widgets:rules.text.addedInLast", { value: rule.value });
    case "playedInLast":
      return i18n.t("widgets:rules.text.playedInLast", { value: rule.value });
    case "yearRange":
      return i18n.t("widgets:rules.text.yearRange", rule.value);
    case "durationMinutes":
      return i18n.t(`widgets:rules.text.durationMinutes_${rule.op}`, { value: rule.value });
    case "rating":
      return i18n.t(`widgets:rules.text.rating_${rule.op}`, { value: rule.value });
    case "skips":
      return i18n.t("widgets:rules.text.skips", { value: rule.value });
    case "mood":
      return i18n.t(`widgets:rules.text.mood_${rule.op}`, { value: i18n.t(`widgets:set.moods.${rule.value}`) });
    case "tempo":
      return i18n.t("widgets:rules.text.tempo", { value: i18n.t(`widgets:rules.tempos.${rule.value}`) });
    case "energy":
      return i18n.t("widgets:rules.text.energy", { value: i18n.t(`widgets:rules.energies.${rule.value}`) });
    case "user":
      return i18n.t(`widgets:rules.text.user_${rule.op}`, { value: personName(rule.value, people) });
    case "plays":
      return i18n.t(`widgets:rules.text.plays_${rule.op}`, { value: rule.value });
    case "notPlayedInLast":
      return i18n.t("widgets:rules.text.notPlayedInLast", { value: rule.value });
    case "addedOlderThan":
      return i18n.t("widgets:rules.text.addedOlderThan", { value: rule.value });
    case "bitrate":
      return i18n.t(`widgets:rules.text.bitrate_${rule.op}`, { value: rule.value });
    case "ownedShare":
      return i18n.t(`widgets:rules.text.ownedShare_${rule.op}`, { value: percentOf(rule.value) });
    case "favorite":
      return i18n.t(`widgets:rules.text.favorite_${yesNo(rule.value)}`);
    case "inLibrary":
      return i18n.t(`widgets:rules.text.inLibrary_${yesNo(rule.value)}`);
    case "artistInLibrary":
      return i18n.t(`widgets:rules.text.artistInLibrary_${yesNo(rule.value)}`);
    case "requestStatus":
      return i18n.t("widgets:rules.text.requestStatus", { value: i18n.t(`status:request.${rule.value}.label`) });
    case "genre":
      return i18n.t("widgets:rules.text.genre", { value: rule.value });
    case "decade":
      return rule.value === "myTop"
        ? i18n.t("widgets:rules.text.decadeMyTop")
        : i18n.t("widgets:rules.text.decade", { value: i18n.t("discover:customWidget.decade", { year: rule.value }) });
    case "artistInMyTop":
      return i18n.t("widgets:rules.text.artistInMyTop", { n: rule.value.n, days: rule.value.days });
    case "inCurrentTimeSlot":
      return i18n.t("widgets:rules.text.inCurrentTimeSlot");
    case "releaseType":
      return i18n.t(`widgets:rules.text.releaseType_${rule.op}`, {
        value: i18n.t(`widgets:rules.releaseTypes.${rule.value}`),
      });
    case "listeners":
      return i18n.t(`widgets:rules.text.listeners_${rule.op}`, { value: formatCompactCount(rule.value) });
    case "listens":
      return i18n.t(`widgets:rules.text.listens_${rule.op}`, { value: formatCompactCount(rule.value) });
  }
}

export function monthName(month: number): string {
  return new Date(MONTH_NAME_REFERENCE_YEAR, month - 1, 1).toLocaleDateString(i18n.language, { month: "long" });
}

function timeText(time: RecipeTime): string {
  switch (time.mode) {
    case "relative":
      return i18n.t("widgets:time.relative", { count: time.days });
    case "named":
      return i18n.t(`widgets:periods.${time.value}`);
    case "absolute":
      return time.month === undefined
        ? i18n.t("widgets:time.absoluteYear", { year: time.year })
        : i18n.t("widgets:time.absoluteMonth", { month: monthName(time.month), year: time.year });
    case "sameLastYear":
      return i18n.t("widgets:time.sameLastYear", { count: time.days });
  }
}

function headOf(recipe: RecipeQuery): string {
  const measure = i18n.t(`widgets:measures.${recipe.measure}`);
  const time = timeText(recipe.time);
  if (recipe.groupBy) {
    return i18n.t("widgets:readback.series", { measure, time, unit: i18n.t(`widgets:units.${recipe.groupBy}`) });
  }
  const parts = {
    count: recipe.pick.limit,
    subject: i18n.t(`widgets:subjects.${recipe.subject}`),
    order: i18n.t(`widgets:orders.${recipe.pick.order}`),
    measure,
    time,
  };
  const rotation = recipe.pick.random?.rotate;
  return rotation
    ? i18n.t("widgets:readback.pick", { ...parts, rotation: i18n.t(`widgets:readback.${rotation}`) })
    : i18n.t("widgets:readback.show", parts);
}

export function readbackOf(recipe: RecipeQuery, people: readonly HouseholdMember[] = []): string {
  const { mode, list } = ruleListOf(recipe.rules);
  const joiner = i18n.t(mode === "all" ? "widgets:readback.and" : "widgets:readback.or");
  const rules = list.map((rule) => ruleText(rule, people)).join(joiner);
  return [
    headOf(recipe),
    recipe.compare === "previous" ? i18n.t("widgets:readback.compared") : "",
    list.length > 0 ? i18n.t("widgets:readback.where", { rules }) : "",
    i18n.t("widgets:readback.end"),
  ].join("");
}

export function feedSourceOf(catalog: WidgetCatalog, source: FeedSource): CatalogFeedSource | undefined {
  return catalog.feeds.sources.find((entry) => entry.key === source);
}

export function feedSourceChoices(catalog: WidgetCatalog, chosen: FeedSource): CatalogFeedSource[] {
  const active = catalog.feeds.activeIntegrations;
  return catalog.feeds.sources.filter(
    (entry) => entry.key === chosen || entry.integration === null || active.includes(entry.integration)
  );
}

export function feedSeedOf(feed: FeedQuery): FeedSeed | null {
  switch (feed.source) {
    case "lastfm.similarArtists":
    case "lastfm.similarTracks":
    case "catalog.related":
    case "catalog.radio":
    case "catalog.artistAlbums":
    case "events.upcoming":
      return feed.params.seed;
    case "listenbrainz.recommendations":
    case "listenbrainz.freshReleases":
    case "listenbrainz.playlists":
    case "catalog.trending":
    case "lastfm.charts":
    case "lastfm.lovedTracks":
    case "lastfm.topTracks":
    case "lastfm.topArtists":
    case "lastfm.recentTracks":
    case "listenbrainz.topTracks":
    case "listenbrainz.topArtists":
    case "listenbrainz.charts":
    case "listenbrainz.listens":
    case "listenbrainz.lovedTracks":
    case "feed.rss":
    case "feed.curated":
    case "mediaServer.recentlyAdded":
    case "mediaServer.mostPlayed":
    case "mediaServer.nowPlaying":
    case "mediaServer.playlists":
    case "lidarr.calendar":
    case "lidarr.wanted":
    case "follows.releases":
      return null;
  }
}

export function feedOrderIsFixed(feed: FeedQuery): boolean {
  return feed.source === "follows.releases" && feed.params.window === "both";
}

export function feedServerOf(feed: FeedQuery): MediaServer | null {
  switch (feed.source) {
    case "mediaServer.recentlyAdded":
    case "mediaServer.mostPlayed":
    case "mediaServer.nowPlaying":
    case "mediaServer.playlists":
      return feed.params.server;
    case "lastfm.similarArtists":
    case "lastfm.similarTracks":
    case "catalog.related":
    case "catalog.radio":
    case "catalog.artistAlbums":
    case "events.upcoming":
    case "listenbrainz.recommendations":
    case "listenbrainz.freshReleases":
    case "listenbrainz.playlists":
    case "catalog.trending":
    case "lastfm.charts":
    case "lastfm.lovedTracks":
    case "lastfm.topTracks":
    case "lastfm.topArtists":
    case "lastfm.recentTracks":
    case "listenbrainz.topTracks":
    case "listenbrainz.topArtists":
    case "listenbrainz.charts":
    case "listenbrainz.listens":
    case "listenbrainz.lovedTracks":
    case "feed.rss":
    case "feed.curated":
    case "lidarr.calendar":
    case "lidarr.wanted":
    case "follows.releases":
      return null;
  }
}

function feedWithSource(base: FeedBase, source: FeedSource, defaults: FeedDefaults): FeedQuery {
  const { seed, country, server } = defaults;
  switch (source) {
    case "lastfm.similarArtists":
    case "lastfm.similarTracks":
    case "catalog.related":
    case "catalog.radio":
    case "catalog.artistAlbums":
      return { ...base, source, params: { seed } };
    case "listenbrainz.recommendations":
    case "catalog.trending":
    case "lastfm.lovedTracks":
    case "lastfm.recentTracks":
    case "listenbrainz.listens":
    case "listenbrainz.lovedTracks":
      return { ...base, source, params: {} };
    case "lastfm.topTracks":
    case "lastfm.topArtists":
      return { ...base, source, params: { period: DEFAULT_LASTFM_PERIOD } };
    case "listenbrainz.topTracks":
    case "listenbrainz.topArtists":
    case "listenbrainz.charts":
      return { ...base, source, params: { range: DEFAULT_LISTENBRAINZ_RANGE } };
    case "listenbrainz.freshReleases":
      return {
        ...base,
        source,
        params: { days: DEFAULT_FRESH_RELEASE_DAYS, window: DEFAULT_FRESH_RELEASE_WINDOW },
      };
    case "listenbrainz.playlists":
      return { ...base, source, params: { playlist: DEFAULT_LISTENBRAINZ_PLAYLIST } };
    case "lastfm.charts":
      return { ...base, source, params: { country } };
    case "feed.rss":
      return { ...base, source, params: { url: DEFAULT_NEWS_URL } };
    case "feed.curated":
      return { ...base, source, params: { feed: DEFAULT_CURATED_FEED } };
    case "events.upcoming":
      return { ...base, source, params: { seed, country: null, days: DEFAULT_EVENTS_DAYS } };
    case "mediaServer.recentlyAdded":
    case "mediaServer.mostPlayed":
    case "mediaServer.nowPlaying":
    case "mediaServer.playlists":
      return { ...base, source, params: { server } };
    case "lidarr.calendar":
      return { ...base, source, params: { days: DEFAULT_LIDARR_CALENDAR_DAYS } };
    case "lidarr.wanted":
      return { ...base, source, params: {} };
    case "follows.releases":
      return { ...base, source, params: { window: DEFAULT_FOLLOW_WINDOW, days: DEFAULT_FOLLOW_RELEASE_DAYS } };
  }
}

export function countryOptions(anyLabel: string): SelectMenuOption<string>[] {
  return [
    { value: ANY_COUNTRY, label: anyLabel },
    ...COUNTRIES.map((country) => ({ value: country.code, label: country.name })),
  ];
}

export function withSource(feed: FeedQuery, source: FeedSource, catalog: WidgetCatalog, country: string): FeedQuery {
  const entry = feedSourceOf(catalog, source);
  const fields = entry?.rules ?? [];
  const { mode, list } = ruleListOf(feed.rules);
  const by = entry?.pickBy.includes(feed.pick.by) ? feed.pick.by : "rank";
  const base: FeedBase = {
    type: "feed",
    rules: rulesFrom(
      mode,
      list.filter((rule) => fields.includes(rule.field))
    ),
    pick: { ...feed.pick, by },
  };
  return feedWithSource(base, source, {
    seed: feedSeedOf(feed) ?? DEFAULT_FEED_SEED,
    country,
    server: feedServerOf(feed) ?? catalog.feeds.defaultServer ?? DEFAULT_MEDIA_SERVER,
  });
}

export function withSeed(feed: FeedQuery, seed: FeedSeed): FeedQuery {
  switch (feed.source) {
    case "lastfm.similarArtists":
    case "lastfm.similarTracks":
    case "catalog.related":
    case "catalog.radio":
    case "catalog.artistAlbums":
      return { ...feed, params: { seed } };
    case "events.upcoming":
      return { ...feed, params: { ...feed.params, seed } };
    case "listenbrainz.recommendations":
    case "listenbrainz.freshReleases":
    case "listenbrainz.playlists":
    case "catalog.trending":
    case "lastfm.charts":
    case "lastfm.lovedTracks":
    case "lastfm.topTracks":
    case "lastfm.topArtists":
    case "lastfm.recentTracks":
    case "listenbrainz.topTracks":
    case "listenbrainz.topArtists":
    case "listenbrainz.charts":
    case "listenbrainz.listens":
    case "listenbrainz.lovedTracks":
    case "feed.rss":
    case "feed.curated":
    case "mediaServer.recentlyAdded":
    case "mediaServer.mostPlayed":
    case "mediaServer.nowPlaying":
    case "mediaServer.playlists":
    case "lidarr.calendar":
    case "lidarr.wanted":
    case "follows.releases":
      return feed;
  }
}

export function serverChoicesOf(catalog: WidgetCatalog, chosen: MediaServer): MediaServer[] {
  const connected = catalog.feeds.servers;
  return connected.includes(chosen) ? [...connected] : [...connected, chosen];
}

export function withServer(feed: FeedQuery, server: MediaServer): FeedQuery {
  switch (feed.source) {
    case "mediaServer.recentlyAdded":
    case "mediaServer.mostPlayed":
    case "mediaServer.nowPlaying":
    case "mediaServer.playlists":
      return { ...feed, params: { server } };
    case "lastfm.similarArtists":
    case "lastfm.similarTracks":
    case "catalog.related":
    case "catalog.radio":
    case "catalog.artistAlbums":
    case "events.upcoming":
    case "listenbrainz.recommendations":
    case "listenbrainz.freshReleases":
    case "listenbrainz.playlists":
    case "catalog.trending":
    case "lastfm.charts":
    case "lastfm.lovedTracks":
    case "lastfm.topTracks":
    case "lastfm.topArtists":
    case "lastfm.recentTracks":
    case "listenbrainz.topTracks":
    case "listenbrainz.topArtists":
    case "listenbrainz.charts":
    case "listenbrainz.listens":
    case "listenbrainz.lovedTracks":
    case "feed.rss":
    case "feed.curated":
    case "lidarr.calendar":
    case "lidarr.wanted":
    case "follows.releases":
      return feed;
  }
}

export function seedFor(kind: FeedSeedKind, current: FeedSeed | null): FeedSeed {
  if (current?.kind === kind) return current;
  switch (kind) {
    case "myTopArtists":
      return DEFAULT_FEED_SEED;
    case "favorites":
    case "followed":
      return { kind };
  }
}

function feedHeadOf(feed: FeedQuery): string {
  if (feed.source === "follows.releases") {
    return i18n.t("widgets:readback.followReleases", { count: feed.pick.limit, days: feed.params.days });
  }
  return i18n.t("widgets:readback.feed", {
    count: feed.pick.limit,
    source: i18n.t(`widgets:feeds.sources.${feed.source}`),
  });
}

export function feedReadbackOf(feed: FeedQuery): string {
  const { mode, list } = ruleListOf(feed.rules);
  const joiner = i18n.t(mode === "all" ? "widgets:readback.and" : "widgets:readback.or");
  return [
    feedHeadOf(feed),
    list.length > 0 ? i18n.t("widgets:readback.where", { rules: list.map((rule) => ruleText(rule)).join(joiner) }) : "",
    i18n.t("widgets:readback.end"),
  ].join("");
}

export function viewChoicesOf(
  catalog: WidgetCatalog,
  blocks: { fitting: readonly WidgetBlock[]; reachable: readonly WidgetBlock[] },
  current: WidgetBlock,
  showAll: boolean
): ViewChoice[] {
  const keptCurrent = !blocks.fitting.includes(current) && blocks.reachable.includes(current) ? [current] : [];
  const extra = blocks.reachable.filter((block) => !blocks.fitting.includes(block) && block !== current);
  const shown = [...blocks.fitting, ...keptCurrent, ...extra];
  const fits = shown.map((block, index) => ({
    block,
    fits: true,
    suggested: index === 0 && blocks.fitting.length > 0,
  }));
  if (!showAll) return fits;
  const rest = catalog.blocks
    .map((entry) => entry.key)
    .filter((block) => !shown.includes(block))
    .map((block) => ({ block, fits: false, suggested: false }));
  return [...fits, ...rest];
}

export function previewableDraft(draft: WidgetDraft, fallbackName: string): WidgetDraft {
  if (draft.meta.name.trim().length > 0) return draft;
  return { ...draft, meta: { ...draft.meta, name: fallbackName } };
}

export function previewIsRefreshing({
  draft,
  previewDraft,
  isPlaceholderData,
  isFetching,
}: PreviewRefreshInput): boolean {
  return draft !== previewDraft || (isPlaceholderData && isFetching);
}

export function draftKeyOf(draft: WidgetDraft): string {
  return JSON.stringify(draft);
}

export function startsFrom(preset: WidgetPreset, query: WidgetQuery): boolean {
  return preset.startFrom && (query.type !== "playlists" || preset.draft.query.type === "playlists");
}

export function presetDraftOf(preset: WidgetPreset, name: string): WidgetDraft {
  return { ...preset.draft, meta: { ...preset.draft.meta, name } };
}

export function clampedNumber(raw: string, min: number, max: number): number | null {
  if (raw.trim() === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function matchingIcons<T extends string>(icons: readonly T[], query: string): T[] {
  const terms = searchTerms(query);
  return terms.length > 0 ? icons.filter((icon) => matchesTerms(terms, [icon])) : [...icons];
}
