import type { TFunction } from "i18next";

import { DropImportFileStatus } from "@api/__generated__/types";
import type { FilterSortFilterOption } from "@components/ui/FilterSortDropdown";
import { formatBytes, formatTrackDuration } from "@utils/formatters";
import { foldText } from "@utils/search";

import {
  collisionQualityLabel,
  needOf,
  qualityText,
  reviewCounts,
  stagedFilePath,
  standingOf,
  stripExtension,
} from "../../helpers";
import type {
  DropImportDestination,
  DropImportFile,
  DropImportIdentityConflict,
  DropImportMatch,
  DropImportOwnTags,
  LeftOutReason,
  NeedReason,
  ResultKind,
  ReviewCounts,
  ReviewPhase,
} from "../../types";
import {
  ALBUM_KEY_PREFIX,
  CHECKABLE_NEEDS,
  COVER_VERSION_PARAM,
  EMBEDDED_COVER_PATH_SUFFIX,
  IDENTIFIED_BY_KEYS,
  MAX_NAME_TRACK_DIGITS,
  MULTI_KEY,
  NAME_PART_SEPARATOR,
  NAME_WORD_BREAKS,
  NEED_LABEL_KEYS,
  NEED_ORDER,
  RESULT_LABEL_KEYS,
  RESULT_ORDER,
  RESULT_TONES,
  ROW_SELECTOR,
  SAME_LENGTH_TOLERANCE_SECONDS,
  STAGED_COVER_PATH_SUFFIX,
} from "./constants";
import type {
  AlbumEntry,
  AlbumGroupTrack,
  AlbumGroupView,
  CoverSource,
  FileEntry,
  NamedFile,
  NameParts,
  NeedFilter,
  OwnNumberField,
  OwnTagField,
  ProgressSegment,
  ResultFilter,
  RowChip,
  RowSubtitle,
  RowText,
  TwinCompareRow,
  ReviewEntry,
  ReviewModel,
  ReviewShown,
  ReviewTab,
  ReviewViewState,
  SavedRow,
  SharedTagField,
} from "./types";

export function albumKey(albumId: string): string {
  return `${ALBUM_KEY_PREFIX}${albumId}`;
}

export function secondsOf(durationMs: number | null): number | null {
  return durationMs === null ? null : Math.round(durationMs / 1000);
}

function resultKindOf(entry: FileEntry): ResultKind | null {
  switch (entry.standing) {
    case "ready":
    case "adding":
      return "ready";
    case "added":
      return "added";
    case "have":
      return "have";
    case "out":
      return "out";
    case "failed":
      return "failed";
    case "waiting":
    case "needs":
      return null;
  }
}

function leftOutReasonOf(file: DropImportFile, byId: ReadonlyMap<string, DropImportFile>): LeftOutReason | null {
  if (standingOf(file) !== "out") return null;
  const kept = file.twin_of === null ? undefined : byId.get(file.twin_of);
  return kept !== undefined && standingOf(kept) !== "out" ? "copy" : "you";
}

function isAlbumMember(file: DropImportFile): boolean {
  const standing = standingOf(file);
  return (
    file.group_album_id !== null &&
    file.match !== null &&
    (standing === "ready" || standing === "adding" || standing === "added")
  );
}

function albumGroupsOf(files: readonly DropImportFile[]): AlbumGroupView[] {
  const ids = [...new Set(files.flatMap((file) => (file.group_album_id === null ? [] : [file.group_album_id])))];
  return ids.flatMap((id) => {
    const members = files.filter((file) => file.group_album_id === id && isAlbumMember(file));
    const misfits = files.filter((file) => file.group_album_id === id && needOf(file, true) === "misfit");
    const lead = members[0]?.match ?? null;
    if (members.length === 0 && misfits.length === 0) return [];
    return [
      {
        id,
        key: albumKey(id),
        title: lead?.album ?? "",
        artist: lead?.albumArtist ?? lead?.artist ?? "",
        cover: lead?.coverUrl ?? null,
        members,
        misfits,
        state: members.length > 0 && members.every((file) => standingOf(file) === "added") ? "added" : "ready",
      },
    ];
  });
}

function orderOf<T>(order: readonly T[], value: T | null): number {
  const index = value === null ? -1 : order.indexOf(value);
  return index === -1 ? order.length : index;
}

export function buildReviewModel(files: readonly DropImportFile[], grouped: boolean): ReviewModel {
  const fileById = new Map(files.map((file) => [file.id, file]));
  const albums = grouped ? albumGroupsOf(files) : [];
  const memberIds = new Set(albums.flatMap((album) => album.members.map((file) => file.id)));

  const entries: FileEntry[] = files.map((file) => {
    const need = needOf(file, grouped);
    return {
      kind: "file",
      key: file.id,
      selectKey: need === "misfit" && file.group_album_id !== null ? albumKey(file.group_album_id) : file.id,
      file,
      standing: standingOf(file),
      need,
      fellows:
        need === "twin"
          ? files.filter(
              (other) =>
                needOf(other, grouped) === "twin" && other.identified_external_id === file.identified_external_id
            )
          : [],
      leftOut: leftOutReasonOf(file, fileById),
    };
  });
  const byId = new Map(entries.map((entry) => [entry.file.id, entry]));

  const needs = entries
    .filter((entry) => entry.need !== null && (entry.need !== "twin" || entry.fellows[0]?.id === entry.file.id))
    .sort((a, b) => orderOf(NEED_ORDER, a.need) - orderOf(NEED_ORDER, b.need));

  const albumEntries: AlbumEntry[] = albums
    .filter((album) => album.members.length > 0)
    .map((album) => ({ kind: "album", key: album.key, selectKey: album.key, album }));

  const settled = entries
    .filter((entry) => resultKindOf(entry) !== null && !memberIds.has(entry.file.id))
    .sort((a, b) => orderOf(RESULT_ORDER, resultKindOf(a)) - orderOf(RESULT_ORDER, resultKindOf(b)));

  const waiting = entries.filter((entry) => entry.standing === "waiting");

  return { byId, counts: reviewCounts(files), needs, results: [...albumEntries, ...settled, ...waiting], albums };
}

export function leftOutCopyOf(file: DropImportFile, files: readonly DropImportFile[]): DropImportFile | null {
  return (
    files.find((other) => other.status === DropImportFileStatus.enum.discarded && other.twin_of === file.id) ?? null
  );
}

function fileFields(file: DropImportFile): (string | null | undefined)[] {
  return [
    file.original_name,
    file.tag_title,
    file.tag_artist,
    file.tag_album,
    file.match?.title,
    file.match?.artist,
    file.match?.album,
    file.own_tags?.title,
    file.own_tags?.artist,
    file.own_tags?.album,
  ];
}

export function matchesFileQuery(file: DropImportFile, foldedQuery: string): boolean {
  if (foldedQuery === "") return true;
  return fileFields(file).some((field) => typeof field === "string" && foldText(field).includes(foldedQuery));
}

function matchesEntryQuery(entry: ReviewEntry, foldedQuery: string): boolean {
  if (foldedQuery === "") return true;
  if (entry.kind === "file") return matchesFileQuery(entry.file, foldedQuery);
  return (
    foldText(`${entry.album.title} ${entry.album.artist}`).includes(foldedQuery) ||
    entry.album.members.some((file) => matchesFileQuery(file, foldedQuery))
  );
}

export function needCount(model: ReviewModel, need: NeedReason): number {
  return model.needs.filter((entry) => entry.need === need).length;
}

export function resultCount(counts: ReviewCounts, kind: ResultKind): number {
  return kind === "ready" ? counts.ready + counts.adding : counts[kind];
}

function resultFilterOf(entry: ReviewEntry): ResultKind | null {
  return entry.kind === "album" ? entry.album.state : resultKindOf(entry);
}

function autoTab(model: ReviewModel, phase: ReviewPhase): ReviewTab {
  return phase === "review" && model.needs.length > 0 ? "needs" : "identified";
}

function tabOf(model: ReviewModel, phase: ReviewPhase, state: ReviewViewState): ReviewTab {
  if (state.tabMode.kind === "fixed") return state.tabMode.tab;
  if (state.tabMode.kind === "follow" && state.selected !== null) {
    if (model.needs.some((entry) => entry.selectKey === state.selected)) return "needs";
    if (model.results.some((entry) => entry.selectKey === state.selected)) return "identified";
  }
  return autoTab(model, phase);
}

export function isCheckable(entry: FileEntry, model: ReviewModel, phase: ReviewPhase): boolean {
  if (phase !== "review") return false;
  if (entry.need !== null) return CHECKABLE_NEEDS.has(entry.need);
  return entry.standing === "ready" && !model.albums.some((album) => album.members.includes(entry.file));
}

function isOwnTagged(file: DropImportFile): boolean {
  const standing = standingOf(file);
  return file.own_tags !== null && (standing === "ready" || standing === "needs");
}

export function reviewShown(model: ReviewModel, phase: ReviewPhase, state: ReviewViewState): ReviewShown {
  const tab = tabOf(model, phase, state);
  const needFilter: NeedFilter =
    state.needFilter !== "all" && needCount(model, state.needFilter) === 0 ? "all" : state.needFilter;
  const resultFilter: ResultFilter =
    state.resultFilter !== "all" && resultCount(model.counts, state.resultFilter) === 0 ? "all" : state.resultFilter;
  const foldedQuery = foldText(state.query.trim());

  const entries: ReviewEntry[] =
    tab === "needs"
      ? model.needs.filter(
          (entry) => (needFilter === "all" || entry.need === needFilter) && matchesEntryQuery(entry, foldedQuery)
        )
      : model.results.filter(
          (entry) =>
            (resultFilter === "all" || resultFilterOf(entry) === resultFilter) && matchesEntryQuery(entry, foldedQuery)
        );

  const checked = state.checkedIds.flatMap((id) => {
    const entry = model.byId.get(id);
    return entry !== undefined && isCheckable(entry, model, phase) ? [entry.file] : [];
  });
  const multi = state.multiIds.flatMap((id) => {
    const entry = model.byId.get(id);
    return entry !== undefined && isOwnTagged(entry.file) ? [entry.file] : [];
  });

  const selected = state.selected;
  const exists =
    selected !== null && (model.byId.has(selected) || model.albums.some((album) => album.key === selected));
  const visible = entries.some((entry) => entry.selectKey === selected);
  const held = selected === MULTI_KEY ? multi.length > 0 : state.pinned ? exists : visible;
  const first = entries.find((entry) => entry.kind === "album" || entry.standing !== "waiting");
  const selection = held ? selected : phase === "review" ? (first?.selectKey ?? null) : null;

  return { tab, needFilter, resultFilter, entries, selection, checked, multi };
}

export function steppedEntry(entries: readonly ReviewEntry[], rowKey: string, direction: 1 | -1): ReviewEntry | null {
  const index = entries.findIndex((entry) => entry.key === rowKey);
  return index === -1 ? null : (entries[index + direction] ?? null);
}

function songOf(file: DropImportFile): { title: string; artist: string; album: string } | null {
  if (file.own_tags !== null) return file.own_tags;
  return file.match;
}

export function songTitleOf(file: DropImportFile): string {
  return songOf(file)?.title || file.tag_title || stripExtension(file.original_name);
}

export function changedTags(files: readonly NamedFile[]): NamedFile[] {
  return files.filter(({ file, tags }) => file.own_tags === null || !sameOwnTags(tags, file.own_tags));
}

export function rowTextOf(entry: FileEntry): RowText {
  const { file, standing, need } = entry;
  const song = songOf(file);
  if (standing === "waiting") return { title: file.original_name, subtitle: { kind: "quality" } };
  if (standing === "failed") return { title: file.original_name, subtitle: { kind: "unreadable" } };
  if (standing === "out") {
    return {
      title: file.original_name,
      subtitle: entry.leftOut === "copy" ? { kind: "secondCopy", title: songTitleOf(file) } : { kind: "leftOut" },
    };
  }
  if (file.own_tags !== null || need === null) {
    return {
      title: song === null ? file.original_name : song.title === "" ? null : song.title,
      subtitle: {
        kind: "song",
        artist: song === null || song.artist === "" ? null : song.artist,
        album: song?.album ?? "",
      },
    };
  }
  const title = file.tag_title ?? file.original_name;
  if (need === "twin") {
    return {
      title,
      subtitle: { kind: "copies", artist: file.tag_artist ?? song?.artist ?? "", count: entry.fellows.length },
    };
  }
  if (need === "misfit") return { title, subtitle: { kind: "text", text: file.original_name } };
  if (file.tag_artist) return { title, subtitle: { kind: "text", text: file.tag_artist } };
  return { title, subtitle: need === "nomatch" ? { kind: "noTags" } : { kind: "text", text: "" } };
}

export function rowSubtitleText(file: DropImportFile, subtitle: RowSubtitle, t: TFunction<"library">): string {
  switch (subtitle.kind) {
    case "text":
      return subtitle.text;
    case "song":
      return [subtitle.artist ?? t("dropImport.row.unknownArtist"), subtitle.album]
        .filter((part) => part.length > 0)
        .join(" · ");
    case "quality":
      return qualityText(file.facts?.quality ?? null, "");
    case "unreadable":
      return t("dropImport.row.unreadable");
    case "leftOut":
      return t("dropImport.row.leftOut");
    case "noTags":
      return t("dropImport.row.noTags");
    case "secondCopy":
      return t("dropImport.row.secondCopy", { title: subtitle.title });
    case "copies":
      return subtitle.artist === ""
        ? t("dropImport.row.copiesPlain", { count: subtitle.count })
        : t("dropImport.row.copies", { artist: subtitle.artist, count: subtitle.count });
  }
}

export function needFilterOptions(
  model: ReviewModel,
  current: NeedFilter,
  t: TFunction<"library">
): FilterSortFilterOption<NeedFilter>[] {
  const reasons: FilterSortFilterOption<NeedFilter>[] = NEED_ORDER.map((need) => ({
    value: need,
    label: t(NEED_LABEL_KEYS[need]),
    count: needCount(model, need),
  }));
  return [
    { value: "all", label: t("dropImport.toolbar.all"), count: model.needs.length },
    ...reasons.filter((option) => option.count !== 0 || option.value === current),
  ];
}

export function resultFilterOptions(
  counts: ReviewCounts,
  current: ResultFilter,
  t: TFunction<"library">
): FilterSortFilterOption<ResultFilter>[] {
  const results: FilterSortFilterOption<ResultFilter>[] = RESULT_ORDER.map((kind) => ({
    value: kind,
    label: t(RESULT_LABEL_KEYS[kind]),
    count: resultCount(counts, kind),
  }));
  return [
    { value: "all", label: t("dropImport.toolbar.all"), count: counts.identified },
    ...results.filter((option) => option.count !== 0 || option.value === current),
  ];
}

export function rowElement(list: HTMLElement | null, rowKey: string): HTMLElement | null {
  const rows = list === null ? [] : Array.from(list.querySelectorAll<HTMLElement>(ROW_SELECTOR));
  return rows.find((row) => row.dataset.row === rowKey) ?? null;
}

export function isRowSelected(entry: ReviewEntry, selection: string | null, checkedCount: number): boolean {
  if (selection === null || checkedCount > 1) return false;
  if (entry.selectKey === selection) return true;
  return entry.kind === "file" && entry.fellows.some((file) => file.id === selection);
}

export function rowCoverOf(entry: FileEntry): CoverSource {
  const { file, standing, need } = entry;
  if (standing === "waiting" || standing === "failed") return { kind: "none" };
  if (file.own_tags !== null) return ownCoverOf(file, file.own_tags);
  if (need !== null && need !== "twin" && need !== "copy") return { kind: "none" };
  return catalogCover(file.match?.coverUrl ?? null);
}

export function rowChipOf(entry: FileEntry, phase: ReviewPhase): RowChip {
  const { file, standing, need } = entry;
  if (need !== null) return { tone: "warning", key: NEED_LABEL_KEYS[need] };
  switch (standing) {
    case "waiting":
      return { tone: "neutral", key: "dropImport.row.waiting" };
    case "added":
    case "have":
    case "out":
    case "failed":
      return { tone: RESULT_TONES[standing], key: RESULT_LABEL_KEYS[standing] };
    case "adding":
      return { tone: "active", key: "dropImport.row.adding" };
    case "needs":
    case "ready":
      if (phase === "adding") return { tone: "active", key: "dropImport.row.adding" };
      if (file.collision_choice === "mine") return { tone: "active", key: "dropImport.row.replaces" };
      return {
        tone: "active",
        key: file.identified_by === null ? RESULT_LABEL_KEYS.ready : IDENTIFIED_BY_KEYS[file.identified_by],
      };
  }
}

export function conflictSongs(conflict: DropImportIdentityConflict): { matched: string; observed: string | null } {
  const observed = [conflict.observed.artist, conflict.observed.title].filter((part): part is string => Boolean(part));
  return {
    matched: `${conflict.matched.artist} - ${conflict.matched.title}`,
    observed: observed.length > 0 ? observed.join(" - ") : null,
  };
}

export function withinSameLength(fileSeconds: number | null, songSeconds: number): boolean {
  return fileSeconds !== null && Math.abs(fileSeconds - songSeconds) <= SAME_LENGTH_TOLERANCE_SECONDS;
}

export function albumFolderOf(album: AlbumGroupView): string | null {
  const destination = album.members.find((file) => file.destination !== null)?.destination ?? null;
  return destination === null ? null : destinationParts(destination).slice(0, -1).join(" / ");
}

export function twinCompareRows(first: DropImportFile, second: DropImportFile, unknownLabel: string): TwinCompareRow[] {
  const length = (file: DropImportFile): string =>
    file.duration_ms === null || file.duration_ms <= 0 ? unknownLabel : formatTrackDuration(file.duration_ms);
  const size = (file: DropImportFile): string => {
    const bytes = file.facts?.sizeBytes ?? null;
    return bytes === null ? unknownLabel : formatBytes(bytes);
  };
  return [
    {
      key: "quality",
      first: qualityText(first.facts?.quality ?? null, unknownLabel),
      second: qualityText(second.facts?.quality ?? null, unknownLabel),
    },
    { key: "length", first: length(first), second: length(second) },
    { key: "size", first: size(first), second: size(second) },
  ];
}

export function stripSegments(counts: ReviewCounts, phase: ReviewPhase): ProgressSegment[] {
  const segments: ProgressSegment[] = [
    { key: "added", tone: RESULT_TONES.added, labelKey: RESULT_LABEL_KEYS.added, count: counts.added },
    {
      key: "ready",
      tone: RESULT_TONES.ready,
      labelKey: phase === "adding" ? "dropImport.row.adding" : RESULT_LABEL_KEYS.ready,
      count: counts.ready + counts.adding,
    },
    { key: "have", tone: RESULT_TONES.have, labelKey: RESULT_LABEL_KEYS.have, count: counts.have },
    { key: "needs", tone: "warning", labelKey: "dropImport.strip.needs", count: counts.needs },
    { key: "out", tone: RESULT_TONES.out, labelKey: RESULT_LABEL_KEYS.out, count: counts.out },
    { key: "failed", tone: RESULT_TONES.failed, labelKey: RESULT_LABEL_KEYS.failed, count: counts.failed },
    { key: "waiting", tone: "neutral", labelKey: "dropImport.row.waiting", count: counts.waiting },
  ];
  return segments.filter((segment) => segment.count > 0);
}

export function stripPercent(counts: ReviewCounts, phase: ReviewPhase): number {
  const done = phase === "adding" ? counts.added : counts.identified;
  return counts.total === 0 ? 0 : Math.round((done / counts.total) * 100);
}

export function numberedTags(files: readonly NamedFile[]): NamedFile[] {
  return files.map(({ file, tags }, index) => ({ file, tags: { ...tags, trackNumber: index + 1 } }));
}

function stagedCoverSrc(file: DropImportFile): string {
  const version = new Date(file.updated_at).getTime();
  return `${stagedFilePath(file.id, STAGED_COVER_PATH_SUFFIX)}?${COVER_VERSION_PARAM}=${version}`;
}

export function ownCoverOf(file: DropImportFile, tags: DropImportOwnTags): CoverSource {
  if (tags.cover === "image") return { kind: "staged", src: stagedCoverSrc(file) };
  if (tags.cover === "file" && file.facts?.tags.hasCover === true) {
    return { kind: "staged", src: stagedFilePath(file.id, EMBEDDED_COVER_PATH_SUFFIX) };
  }
  return { kind: "none" };
}

export function catalogCover(url: string | null): CoverSource {
  return url === null ? { kind: "none" } : { kind: "catalog", url };
}

export function fileCoverOf(file: DropImportFile): CoverSource {
  if (file.own_tags !== null) return ownCoverOf(file, file.own_tags);
  return catalogCover(file.match?.coverUrl ?? file.cover_url);
}

export function sameOwnTags(a: DropImportOwnTags, b: DropImportOwnTags): boolean {
  return (
    a.title === b.title &&
    a.artist === b.artist &&
    a.albumArtist === b.albumArtist &&
    a.album === b.album &&
    a.trackNumber === b.trackNumber &&
    a.discNumber === b.discNumber &&
    a.year === b.year &&
    a.genre === b.genre &&
    a.isrc === b.isrc &&
    a.cover === b.cover
  );
}

function isDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

export function numberFromInput(raw: string): number | null {
  const digits = [...raw].filter(isDigit).join("");
  return digits === "" ? null : Number(digits);
}

function withNumberField(tags: DropImportOwnTags, field: OwnNumberField, raw: string): DropImportOwnTags {
  return { ...tags, [field]: numberFromInput(raw) };
}

export function withTagField(tags: DropImportOwnTags, field: OwnTagField, raw: string): DropImportOwnTags {
  switch (field) {
    case "trackNumber":
    case "discNumber":
    case "year":
      return withNumberField(tags, field, raw);
    case "title":
    case "artist":
    case "albumArtist":
    case "album":
    case "genre":
    case "isrc":
      return { ...tags, [field]: raw };
  }
}

export function withCoverChoice(tags: DropImportOwnTags, choice: string): DropImportOwnTags | null {
  if (choice === "file") return { ...tags, cover: "file" };
  if (choice === "none") return { ...tags, cover: "none" };
  return null;
}

function spacedWords(base: string): string {
  const spaced = NAME_WORD_BREAKS.reduce((text, mark) => text.split(mark).join(" "), base);
  return spaced
    .split(" ")
    .filter((word) => word.length > 0)
    .join(" ");
}

export function namePartsOf(fileName: string): NameParts {
  const base = stripExtension(fileName);
  const parts = base
    .split(NAME_PART_SEPARATOR)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  const [artist] = parts;
  const title = parts.at(-1);
  if (parts.length < 2 || artist === undefined || title === undefined) {
    return { title: spacedWords(base), artist: null, album: null, trackNumber: null };
  }
  if (parts.length === 2) return { title, artist, album: null, trackNumber: null };

  const middle = parts.slice(1, -1).join(NAME_PART_SEPARATOR);
  const words = middle.split(" ").filter((word) => word.length > 0);
  const last = words.at(-1) ?? "";
  const numbered = last.length > 0 && last.length <= MAX_NAME_TRACK_DIGITS && [...last].every(isDigit);
  return numbered
    ? { title, artist, album: words.slice(0, -1).join(" "), trackNumber: Number(last) }
    : { title, artist, album: middle, trackNumber: null };
}

export function filledFromName(tags: DropImportOwnTags, fileName: string): DropImportOwnTags {
  const parts = namePartsOf(fileName);
  return {
    ...tags,
    title: parts.title,
    artist: parts.artist ?? tags.artist,
    album: parts.album ?? tags.album,
    trackNumber: parts.trackNumber ?? tags.trackNumber,
  };
}

export function savedRows(
  file: DropImportFile,
  match: DropImportMatch,
  coverLabels: { inFile: string; fromCatalog: string }
): SavedRow[] {
  const tags = file.facts?.tags ?? null;
  const text = (value: string | number | null | undefined): string =>
    value === null || value === undefined ? "" : String(value);
  const row = (key: SavedRow["key"], inFile: string, catalog: string): SavedRow => ({
    key,
    inFile,
    saved: catalog === "" ? inFile : catalog,
  });
  const cover = tags?.hasCover === true ? coverLabels.inFile : "";
  return [
    row("title", text(tags?.title), match.title),
    row("artist", text(tags?.artist), match.artist),
    row("album", text(tags?.album), match.album),
    row("track", text(tags?.trackNumber), text(match.trackNumber)),
    row("year", text(tags?.year), text(match.year)),
    row("genre", text(tags?.genre), text(match.genre)),
    row("cover", cover, cover !== "" || match.coverUrl === null ? "" : coverLabels.fromCatalog),
  ];
}

export function changedRows(rows: readonly SavedRow[]): number {
  return rows.filter((row) => row.inFile !== row.saved).length;
}

export function fileMetaParts(file: DropImportFile): string[] {
  const quality = file.facts?.quality ?? null;
  const size = file.facts?.sizeBytes ?? null;
  return [
    quality === null ? null : collisionQualityLabel(quality),
    file.duration_ms === null || file.duration_ms <= 0 ? null : formatTrackDuration(file.duration_ms),
    size === null ? null : formatBytes(size),
  ].flatMap((part) => (part === null ? [] : [part]));
}

export function destinationParts(destination: DropImportDestination): string[] {
  return [destination.libraryLabel, ...destination.relativePath.split("/")].filter((part) => part.length > 0);
}

export function defaultSongQuery(file: DropImportFile): string {
  const conflict = file.identity_conflict;
  if (conflict?.kind === "length") return `${conflict.matched.artist} ${conflict.matched.title}`;
  const artist = file.own_tags?.artist || file.tag_artist;
  const title = file.own_tags?.title || file.tag_title;
  if (artist && title) return `${artist} ${title}`;
  if (title) return title;
  return spacedWords(stripExtension(file.original_name));
}

export function observedSongQuery(file: DropImportFile): string {
  const observed = file.identity_conflict?.observed ?? null;
  return [observed?.artist, observed?.title].filter((part): part is string => Boolean(part)).join(" ");
}

export function sharedTagOf(files: readonly DropImportOwnTags[], field: SharedTagField): string | null {
  const [first] = files;
  if (first === undefined) return null;
  const value = first[field];
  return files.every((tags) => tags[field] === value) ? (value === null ? "" : String(value)) : null;
}

export function withSharedTag(tags: DropImportOwnTags, field: SharedTagField, raw: string): DropImportOwnTags {
  return field === "year" ? withNumberField(tags, "year", raw) : { ...tags, [field]: raw };
}

export function albumTrackOf(file: DropImportFile, tracks: readonly AlbumGroupTrack[]): AlbumGroupTrack | null {
  const trackId = file.match?.externalId ?? null;
  return tracks.find((track) => track.id === trackId) ?? null;
}
