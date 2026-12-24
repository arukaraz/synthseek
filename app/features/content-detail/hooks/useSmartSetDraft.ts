"use client";

import type { PlaylistSetQuery } from "@hooks/api/queries/widgets/types";
import { useState } from "react";

export function useSmartSetDraft(stored: PlaylistSetQuery) {
  const storedKey = JSON.stringify(stored);
  const [baselineKey, setBaselineKey] = useState(storedKey);
  const [set, setSet] = useState(stored);

  if (baselineKey !== storedKey) {
    setBaselineKey(storedKey);
    setSet(stored);
  }

  return { set, change: setSet, dirty: JSON.stringify(set) !== baselineKey };
}
