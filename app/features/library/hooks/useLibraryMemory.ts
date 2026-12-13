"use client";

import { useHydrated } from "@hooks/ui/useHydrated";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import { LIBRARY_MEMORY_STORAGE_KEY } from "../constants";
import { parseLibraryMemory, rememberView } from "../helpers";
import type { LibraryView, LibraryViewMemory } from "../types";

const listeners = new Set<() => void>();
let held: string | null = null;
let holders = 0;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readHeld(): string {
  if (held === null) held = window.localStorage.getItem(LIBRARY_MEMORY_STORAGE_KEY) ?? "";
  return held;
}

function hold(): () => void {
  holders += 1;
  return () => {
    holders -= 1;
    if (holders === 0) held = null;
  };
}

export function useLibraryMemory() {
  const ready = useHydrated();
  const raw = useSyncExternalStore(subscribe, readHeld, () => "");
  const memory = useMemo(() => parseLibraryMemory(raw), [raw]);

  useEffect(hold, []);

  const remember = useCallback((view: LibraryView, entry: LibraryViewMemory) => {
    const stored = parseLibraryMemory(window.localStorage.getItem(LIBRARY_MEMORY_STORAGE_KEY) ?? "");
    held = JSON.stringify(rememberView(stored, view, entry));
    window.localStorage.setItem(LIBRARY_MEMORY_STORAGE_KEY, held);
    listeners.forEach((listener) => listener());
  }, []);

  const reload = useCallback(() => {
    held = window.localStorage.getItem(LIBRARY_MEMORY_STORAGE_KEY) ?? "";
  }, []);

  return { ready, memory, remember, reload };
}
