"use client";

import { useCallback, useState } from "react";

import type { DescriptionDraft } from "../components/PlaylistWorkshop/types";

export function useDescriptionDraft(stored: string, save: (next: string) => Promise<void>): DescriptionDraft {
  const [value, setValue] = useState(stored);
  const [synced, setSynced] = useState(stored);

  if (synced !== stored) {
    setSynced(stored);
    setValue(stored);
  }

  const finish = useCallback(() => {
    const next = value.trim();
    if (next !== stored) void save(next).catch(() => setValue(stored));
  }, [value, stored, save]);

  return { value, change: setValue, finish };
}
