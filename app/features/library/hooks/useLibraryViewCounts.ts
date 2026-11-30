"use client";

import { useLibraryCounts } from "@hooks/api";
import { useInternetRadioStations } from "@hooks/api/queries/internet-radio/useInternetRadioStations";
import { useMemo } from "react";

import { viewCountsOf } from "../helpers";
import type { LibraryViewCounts } from "../types";

export function useLibraryViewCounts(): LibraryViewCounts {
  const { data: counts } = useLibraryCounts();
  const { data: stations } = useInternetRadioStations();
  const stationCount = stations?.length;
  return useMemo(() => viewCountsOf(counts, stationCount), [counts, stationCount]);
}
