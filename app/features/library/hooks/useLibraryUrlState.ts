"use client";

import { useUrlParams } from "@hooks/ui/useUrlParam";
import type { UrlParamConfig } from "@hooks/ui/useUrlParam";
import { useCallback, useMemo } from "react";

import { LIBRARY_ALL_FILTER_KEYS, LIBRARY_BASE_PARAMS, LIBRARY_FACET_SEARCH_KEYS, VIEW_CONFIG } from "../constants";
import { isLibraryView, parseFilterValues, resolveEffectiveDirection, serializeFilterValues } from "../helpers";
import type { FacetSearchState, FilterParamMap, LibraryView, SortDirection } from "../types";

function buildSchema() {
  const schema: Record<string, UrlParamConfig> = {
    tab: LIBRARY_BASE_PARAMS.tab,
    q: LIBRARY_BASE_PARAMS.q,
    sort: LIBRARY_BASE_PARAMS.sort,
    dir: LIBRARY_BASE_PARAMS.dir,
  };
  for (const key of LIBRARY_ALL_FILTER_KEYS) schema[key] = { defaultValue: "" };
  for (const key of LIBRARY_FACET_SEARCH_KEYS) schema[`fs_${key}`] = { defaultValue: "" };
  return schema;
}

const SCHEMA = buildSchema();

function clearedFilterParams(): Record<string, string | null> {
  const changes: Record<string, string | null> = {};
  for (const key of LIBRARY_ALL_FILTER_KEYS) changes[key] = null;
  for (const key of LIBRARY_FACET_SEARCH_KEYS) changes[`fs_${key}`] = null;
  return changes;
}

function isSortDirection(value: string | undefined): value is SortDirection {
  return value === "asc" || value === "desc";
}

export function useLibraryUrlState(defaultView: LibraryView) {
  const { values, set, setMany } = useUrlParams(SCHEMA);

  const viewInUrl = isLibraryView(values.tab);
  const view: LibraryView = isLibraryView(values.tab) ? values.tab : defaultView;
  const config = VIEW_CONFIG[view];

  const sort = values.sort || config.defaultSort;
  const rawDir = isSortDirection(values.dir) ? values.dir : undefined;
  const effectiveDirection = resolveEffectiveDirection(config, sort, rawDir);

  const filters = useMemo<FilterParamMap>(() => {
    const map: FilterParamMap = {};
    for (const key of config.filterParamKeys) {
      map[key] = parseFilterValues(values[key]);
    }
    return map;
  }, [config.filterParamKeys, values]);

  const facetSearch = useMemo<FacetSearchState>(() => {
    return {
      artist: values.fs_artist || undefined,
      genre: values.fs_genre || undefined,
      playlist: values.fs_playlist || undefined,
      owner: values.fs_owner || undefined,
    };
  }, [values.fs_artist, values.fs_genre, values.fs_playlist, values.fs_owner]);

  const setTab = useCallback(
    (next: LibraryView) => {
      setMany({ tab: next, sort: null, dir: null });
    },
    [setMany]
  );

  const holdView = useCallback(() => {
    if (!viewInUrl) set("tab", view);
  }, [set, view, viewInUrl]);

  const setSearch = useCallback(
    (next: string) => {
      set("q", next || null);
    },
    [set]
  );

  const setSort = useCallback(
    (next: string) => {
      setMany({ sort: next === config.defaultSort ? null : next, dir: null });
    },
    [setMany, config.defaultSort]
  );

  const setDir = useCallback(
    (next: SortDirection) => {
      const sortDefault = resolveEffectiveDirection(config, sort, undefined);
      set("dir", next === sortDefault ? null : next);
    },
    [set, config, sort]
  );

  const setFilterValues = useCallback(
    (key: string, nextValues: string[]) => {
      set(key, serializeFilterValues(nextValues));
    },
    [set]
  );

  const setOrphan = useCallback(
    (next: boolean) => {
      set("orphan", next ? "true" : null);
    },
    [set]
  );

  const setFacetSearch = useCallback(
    (key: string, next: string) => {
      set(`fs_${key}`, next || null);
    },
    [set]
  );

  const clearFilters = useCallback(() => {
    setMany(clearedFilterParams());
  }, [setMany]);

  const showArtistTracks = useCallback(
    (artist: string) => {
      setMany({
        ...clearedFilterParams(),
        tab: "tracks",
        sort: null,
        dir: null,
        q: null,
        artist: serializeFilterValues([artist]),
      });
    },
    [setMany]
  );

  return {
    view,
    config,
    search: values.q ?? "",
    sort,
    direction: rawDir,
    effectiveDirection,
    filters,
    facetSearch,
    setTab,
    holdView,
    setSearch,
    setSort,
    setDir,
    setFilterValues,
    setOrphan,
    setFacetSearch,
    clearFilters,
    showArtistTracks,
  };
}

export type LibraryUrlController = ReturnType<typeof useLibraryUrlState>;
