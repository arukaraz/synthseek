import { removeDeclaration, setDeclaration } from "@theme/custom/declarations";
import { draftValues, presetValues } from "@theme/custom/draft";
import type { ThemeDraft } from "@theme/custom/types";

import { declaredIcon, resolveIcon } from "./config";
import { APP_ICON_BLOCK, APP_ICON_FILE, APP_ICON_SECTIONS, SPOT_MAX, SPOT_MIN } from "./constants";
import type { AppIconConfig, AppIconSectionId, AppIconSpot } from "./types";

export function iconTextOf(draft: ThemeDraft): string {
  return draft.files[APP_ICON_FILE] ?? "";
}

function withIconText(draft: ThemeDraft, text: string): ThemeDraft {
  if (text === iconTextOf(draft) && Object.hasOwn(draft.files, APP_ICON_FILE)) return draft;
  return { ...draft, files: { ...draft.files, [APP_ICON_FILE]: text } };
}

export function setIconValue(draft: ThemeDraft, name: string, value: string): ThemeDraft {
  return withIconText(draft, setDeclaration(iconTextOf(draft), name, value, APP_ICON_BLOCK));
}

export function resetIconValue(draft: ThemeDraft, name: string): ThemeDraft {
  return withIconText(draft, removeDeclaration(iconTextOf(draft), name, APP_ICON_BLOCK));
}

export function iconConfigOf(draft: ThemeDraft, leftOut: readonly string[] = []): AppIconConfig {
  const applied: ThemeDraft = {
    ...draft,
    files: Object.fromEntries(Object.entries(draft.files).filter(([path]) => !leftOut.includes(path))),
  };
  const fallback = new Map(Object.entries(presetValues(draft.meta.startedFrom)));
  return resolveIcon(declaredIcon(iconTextOf(applied)), draftValues(applied), fallback);
}

export function changedIconNames(draft: ThemeDraft): Set<string> {
  return new Set(declaredIcon(iconTextOf(draft)).keys());
}

export function unsavedIconNames(draft: ThemeDraft, saved: ThemeDraft): Set<string> {
  const now = declaredIcon(iconTextOf(draft));
  const before = declaredIcon(iconTextOf(saved));
  const names = new Set<string>();
  for (const name of new Set([...now.keys(), ...before.keys()])) {
    if (now.get(name) !== before.get(name)) names.add(name);
  }
  return names;
}

export function isIconDirty(draft: ThemeDraft, saved: ThemeDraft): boolean {
  return iconTextOf(draft) !== iconTextOf(saved);
}

function clampSpot(value: number): number {
  return Math.min(SPOT_MAX, Math.max(SPOT_MIN, value));
}

function numberIn(config: AppIconConfig, name: string): number {
  const value = config[name];
  return typeof value === "number" ? value : 0;
}

export function iconSpots(config: AppIconConfig): AppIconSpot[] {
  const positions: Record<AppIconSectionId, [number, number]> = {
    background: [10, 90],
    halo1: [numberIn(config, "--halo-1-x"), numberIn(config, "--halo-1-y")],
    halo2: [numberIn(config, "--halo-2-x"), numberIn(config, "--halo-2-y")],
    glass: [50, 6],
    ring: [100 - numberIn(config, "--ring-inset"), 50],
    logo: [50 + numberIn(config, "--logo-x"), 50 + numberIn(config, "--logo-y")],
    corners: [90, 10],
  };
  return APP_ICON_SECTIONS.map((section) => ({
    id: section.id,
    x: clampSpot(positions[section.id][0]),
    y: clampSpot(positions[section.id][1]),
  }));
}

export function sectionFields(id: AppIconSectionId): string[] {
  return APP_ICON_SECTIONS.find((section) => section.id === id)?.groups.flatMap((group) => group.fields) ?? [];
}
