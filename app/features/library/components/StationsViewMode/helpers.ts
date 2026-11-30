import type { SelectMenuOption } from "@components/ui/SelectMenu";
import type { DirectorySearchInput, RadioStation, UpdateStationInput } from "@hooks/api/queries/internet-radio/types";
import type { LibraryFacetValue } from "@hooks/api/queries/library/types";
import type { LiveStationStatus } from "@hooks/ui/player";
import { COUNTRIES, countryLabelFor } from "@utils/countries";
import { matchesTerms, searchTerms } from "@utils/search";
import type { TFunction } from "i18next";

import type { FilterParamMap, SortDirection, StationSort } from "../../types";
import { ANY_COUNTRY, DIRECTORY_QUERY_MIN, STATION_TAG_FACET_LIMIT } from "./constants";
import type { StationFilters, StationMark, StationMenuKey, StationQuery, StationUpdateDraft } from "./types";

export const noNextPage = (): void => undefined;

function tagKeyOf(tag: string): string {
  return tag.trim().toLowerCase();
}

function countryKeyOf(code: string): string {
  return code.toUpperCase();
}

export function stationFiltersOf(filters: FilterParamMap): StationFilters {
  return {
    country: (filters.country ?? []).map(countryKeyOf),
    tag: (filters.tag ?? []).map(tagKeyOf),
  };
}

export function searchStations(stations: readonly RadioStation[], search: string): RadioStation[] {
  const terms = searchTerms(search);
  if (terms.length === 0) return [...stations];
  return stations.filter((station) => matchesTerms(terms, [station.name, ...station.tags]));
}

export function filterStations(
  stations: readonly RadioStation[],
  filters: StationFilters,
  ignore?: keyof StationFilters
): RadioStation[] {
  return stations.filter((station) => {
    if (ignore !== "country" && filters.country.length > 0) {
      if (station.country === null || !filters.country.includes(countryKeyOf(station.country))) return false;
    }
    if (ignore !== "tag" && filters.tag.length > 0) {
      if (!station.tags.some((tag) => filters.tag.includes(tagKeyOf(tag)))) return false;
    }
    return true;
  });
}

export function sortStations(
  stations: readonly RadioStation[],
  sort: StationSort,
  direction: SortDirection,
  locale: string
): RadioStation[] {
  const collator = new Intl.Collator(locale, { sensitivity: "base", numeric: true });
  const sign = direction === "asc" ? 1 : -1;
  const byName = (a: RadioStation, b: RadioStation) => collator.compare(a.name, b.name);
  const copy = [...stations];

  if (sort === "name") return copy.sort((a, b) => sign * byName(a, b));
  if (sort === "recent") {
    return copy.sort((a, b) => sign * (Date.parse(a.addedAt) - Date.parse(b.addedAt)) || byName(a, b));
  }

  const labels = new Map(
    copy.map((station) => [station.id, station.country === null ? null : countryLabelFor(station.country)])
  );
  return copy.sort((a, b) => {
    const left = labels.get(a.id) ?? null;
    const right = labels.get(b.id) ?? null;
    if (left === null && right === null) return byName(a, b);
    if (left === null) return 1;
    if (right === null) return -1;
    return sign * collator.compare(left, right) || byName(a, b);
  });
}

export function visibleStations(
  stations: readonly RadioStation[],
  query: StationQuery,
  locale: string
): RadioStation[] {
  const filters = stationFiltersOf(query.filters);
  const matching = filterStations(searchStations(stations, query.search), filters);
  return sortStations(matching, query.sort, query.direction, locale);
}

function rankedFacet(counts: Map<string, number>, labelOf: (value: string) => string, locale: string) {
  const collator = new Intl.Collator(locale, { sensitivity: "base" });
  return [...counts.entries()]
    .map(([value, count]): LibraryFacetValue => ({ value, label: labelOf(value), count }))
    .sort((a, b) => b.count - a.count || collator.compare(a.label, b.label));
}

function withSelected(
  values: LibraryFacetValue[],
  selected: readonly string[],
  labelOf: (value: string) => string
): LibraryFacetValue[] {
  const present = new Set(values.map((entry) => entry.value));
  const missing = selected
    .filter((value) => !present.has(value))
    .map((value): LibraryFacetValue => ({ value, label: labelOf(value), count: 0 }));
  return [...values, ...missing];
}

function countryFacet(
  stations: readonly RadioStation[],
  selected: readonly string[],
  locale: string
): LibraryFacetValue[] {
  const counts = new Map<string, number>();
  for (const station of stations) {
    if (station.country === null) continue;
    const key = countryKeyOf(station.country);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return withSelected(rankedFacet(counts, countryLabelFor, locale), selected, countryLabelFor);
}

function tagFacet(stations: readonly RadioStation[], selected: readonly string[], locale: string): LibraryFacetValue[] {
  const counts = new Map<string, number>();
  for (const station of stations) {
    for (const key of new Set(station.tags.map(tagKeyOf))) {
      if (key.length > 0) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  const labelOf = (value: string) => value;
  const top = rankedFacet(counts, labelOf, locale).slice(0, STATION_TAG_FACET_LIMIT);
  return withSelected(top, selected, labelOf);
}

export function stationFacets(
  stations: readonly RadioStation[],
  query: Pick<StationQuery, "search" | "filters">,
  locale: string
): Record<string, LibraryFacetValue[]> {
  const filters = stationFiltersOf(query.filters);
  const searched = searchStations(stations, query.search);
  return {
    country: countryFacet(filterStations(searched, filters, "country"), filters.country, locale),
    tag: tagFacet(filterStations(searched, filters, "tag"), filters.tag, locale),
  };
}

export function isStationLive(status: LiveStationStatus | null): boolean {
  return status === "connecting" || status === "playing";
}

export function stationMarkOf(status: LiveStationStatus | null): StationMark | null {
  if (isStationLive(status)) return "live";
  return status === "failed" ? "failed" : null;
}

function parsedWebAddress(address: string): URL | null {
  try {
    return new URL(address);
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

export function webAddressOf(address: string | null): string | null {
  if (address === null) return null;
  const parsed = parsedWebAddress(address);
  if (parsed === null) return null;
  return parsed.protocol === "http:" || parsed.protocol === "https:" ? address : null;
}

export function stationMenuKeys(station: RadioStation, status: LiveStationStatus | null): StationMenuKey[] {
  return [
    isStationLive(status) ? "stop" : "play",
    ...(webAddressOf(station.homepageUrl) === null ? [] : ["website" as const]),
    "edit",
    ...(station.fromDirectory ? ["refresh" as const] : []),
    "remove",
  ];
}

export function directoryInputOf(text: string, country: string): DirectorySearchInput | null {
  const query = text.trim();
  const named = query.length >= DIRECTORY_QUERY_MIN;
  const countryCode = country === ANY_COUNTRY ? undefined : country;
  if (!named && countryCode === undefined) return null;
  return { query: named ? query : undefined, country: countryCode };
}

export function directoryCountryOptions(anyLabel: string, locale: string): SelectMenuOption<string>[] {
  const collator = new Intl.Collator(locale, { sensitivity: "base" });
  const countries = [...COUNTRIES]
    .map((country) => ({ value: country.code, label: country.name }))
    .sort((a, b) => collator.compare(a.label, b.label));
  return [{ value: ANY_COUNTRY, label: anyLabel }, ...countries];
}

export function addressHostOf(address: string): string {
  const parsed = parsedWebAddress(address);
  return parsed === null || parsed.host.length === 0 ? address : parsed.host;
}

export function stationUpdateInputOf(station: RadioStation, draft: StationUpdateDraft): UpdateStationInput | null {
  const name = draft.name.trim();
  const address = draft.address.trim();
  const renamed = name.length > 0 && name !== station.name;
  const moved = address.length > 0 && address !== station.streamUrl;
  if (!renamed && !moved) return null;
  return { id: station.id, ...(renamed ? { name } : {}), ...(moved ? { streamUrl: address } : {}) };
}

export function detachesFromDirectory(station: RadioStation, address: string): boolean {
  const trimmed = address.trim();
  return station.fromDirectory && trimmed.length > 0 && trimmed !== station.streamUrl;
}

export function stationTagsLabel(tags: readonly string[], limit: number): string {
  return tags.slice(0, limit).join(", ");
}

export function stationFormatLabel(
  station: Pick<RadioStation, "codec" | "bitrateKbps">,
  t: TFunction<"library">,
  short: boolean
): string | null {
  const codec = station.codec === null || station.codec.length === 0 ? null : station.codec.toUpperCase();
  const bitrate = station.bitrateKbps;
  if (codec !== null && bitrate !== null) {
    return t(short ? "stations.format.short" : "stations.format.full", { codec, bitrate });
  }
  if (codec !== null) return codec;
  if (bitrate !== null) return t(short ? "stations.format.bitrateShort" : "stations.format.bitrate", { bitrate });
  return null;
}
