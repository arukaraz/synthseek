"use client";

import { useLocalStorage } from "@hooks/ui/useLocalStorage";
import { useCallback } from "react";

import {
  DISCOGRAPHY_DEFAULT_FILTER,
  DISCOGRAPHY_DEFAULT_SORT,
  DISCOGRAPHY_DIRECTION_STORAGE_KEY,
  DISCOGRAPHY_FILTER_STORAGE_KEY,
  DISCOGRAPHY_SORT_DEFAULT_DIRECTION,
  DISCOGRAPHY_SORT_STORAGE_KEY,
} from "../components/Discography/constants";
import { isDiscographyDirection, isDiscographyFilter, isDiscographySort } from "../components/Discography/helpers";
import type { DiscographySort, DiscographyViewControls } from "../components/Discography/types";

export function useDiscographyView(): DiscographyViewControls {
  const [filter, setFilter] = useLocalStorage(
    DISCOGRAPHY_FILTER_STORAGE_KEY,
    DISCOGRAPHY_DEFAULT_FILTER,
    isDiscographyFilter
  );
  const [sort, setSortRaw] = useLocalStorage(DISCOGRAPHY_SORT_STORAGE_KEY, DISCOGRAPHY_DEFAULT_SORT, isDiscographySort);
  const [direction, setDirection] = useLocalStorage(
    DISCOGRAPHY_DIRECTION_STORAGE_KEY,
    DISCOGRAPHY_SORT_DEFAULT_DIRECTION[DISCOGRAPHY_DEFAULT_SORT],
    isDiscographyDirection
  );

  const setSort = useCallback(
    (next: DiscographySort) => {
      setSortRaw(next);
      setDirection(DISCOGRAPHY_SORT_DEFAULT_DIRECTION[next]);
    },
    [setSortRaw, setDirection]
  );

  return {
    filter: isDiscographyFilter(filter) ? filter : DISCOGRAPHY_DEFAULT_FILTER,
    sort: isDiscographySort(sort) ? sort : DISCOGRAPHY_DEFAULT_SORT,
    direction: isDiscographyDirection(direction)
      ? direction
      : DISCOGRAPHY_SORT_DEFAULT_DIRECTION[DISCOGRAPHY_DEFAULT_SORT],
    setFilter,
    setSort,
    setDirection,
  };
}
