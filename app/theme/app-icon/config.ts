import { APP_ICON_FIELDS, CONTRACT_TOKENS, THEME_CONTRACT } from "@theme/contract";
import type { AppIconField } from "@theme/contract";
import { parseColor, toHex } from "@theme/custom/color";
import { valuesOf } from "@theme/custom/declarations";

import { APP_ICON_BLOCK, FALLBACK_COLOR, MAX_REFERENCE_DEPTH, SWITCH_OFF, SWITCH_ON } from "./constants";
import type { AppIconConfig, AppIconValue } from "./types";

const VARIABLE_PREFIX = "var(";

export function referencedToken(value: string): string | null {
  const text = value.trim();
  if (!text.toLowerCase().startsWith(VARIABLE_PREFIX) || !text.endsWith(")")) return null;
  const name = text.slice(VARIABLE_PREFIX.length, -1).trim();
  if (!name.startsWith("--") || name.length === 2) return null;
  return [...name].some((char) => char === " " || char === "," || char === "(" || char === ")") ? null : name;
}

export function numberWithUnit(value: string, unit: string): number | null {
  const text = value.trim();
  const body = unit === "" ? text : text.endsWith(unit) ? text.slice(0, -unit.length) : text === "0" ? text : null;
  if (body === null || body === "" || !Number.isFinite(Number(body))) return null;
  return Number(body);
}

export function formatIconNumber(value: number, unit: string): string {
  return `${Math.round(value * 1000) / 1000}${unit}`;
}

export function isValidIconValue(field: AppIconField, value: string): boolean {
  const text = value.trim();
  switch (field.kind) {
    case "color": {
      const token = referencedToken(text);
      return token !== null ? CONTRACT_TOKENS.has(token) : parseColor(text) !== null;
    }
    case "number": {
      const number = numberWithUnit(text, field.unit);
      return number !== null && number >= field.min && number <= field.max;
    }
    case "choice":
      return field.options.includes(text);
    case "switch":
      return text === SWITCH_ON || text === SWITCH_OFF;
  }
}

export function declaredIcon(text: string): Map<string, string> {
  const declared = new Map<string, string>();
  for (const [name, value] of valuesOf(text, APP_ICON_BLOCK)) {
    const field = APP_ICON_FIELDS.get(name);
    if (field !== undefined && isValidIconValue(field, value)) declared.set(name, value.trim());
  }
  return declared;
}

export function defaultIconValue(field: AppIconField): string {
  switch (field.kind) {
    case "color":
      return field.follows !== undefined ? `${VARIABLE_PREFIX}${field.follows})` : (field.default ?? FALLBACK_COLOR);
    case "number":
      return formatIconNumber(field.default, field.unit);
    case "choice":
      return field.default;
    case "switch":
      return field.default ? SWITCH_ON : SWITCH_OFF;
  }
}

function alphaByte(alpha: number): string {
  return Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
}

export function pickedIconColor(hex: string, alpha: number): string {
  return alpha < 1 ? `${hex}${alphaByte(alpha)}` : hex;
}

function rgbaOf(value: string): string | null {
  const color = parseColor(value);
  if (color === null) return null;
  return `${toHex(color)}${alphaByte(color.alpha)}`;
}

function resolvedColor(
  value: string,
  tokens: ReadonlyMap<string, string>,
  fallback: ReadonlyMap<string, string>
): string {
  let current = value;
  for (let depth = 0; depth < MAX_REFERENCE_DEPTH; depth += 1) {
    const token = referencedToken(current);
    if (token === null) break;
    const next = tokens.get(token) ?? fallback.get(token);
    if (next === undefined) break;
    current = next;
  }
  const direct = rgbaOf(current);
  if (direct !== null) return direct;
  const token = referencedToken(value);
  const backup = token === null ? undefined : fallback.get(token);
  return (backup === undefined ? null : rgbaOf(backup)) ?? FALLBACK_COLOR;
}

export function resolveIcon(
  declared: ReadonlyMap<string, string>,
  tokens: ReadonlyMap<string, string>,
  fallback: ReadonlyMap<string, string>
): AppIconConfig {
  const config: Record<string, AppIconValue> = {};
  for (const field of THEME_CONTRACT.appIcon) {
    const raw = declared.get(field.name) ?? defaultIconValue(field);
    switch (field.kind) {
      case "color":
        config[field.name] = resolvedColor(raw, tokens, fallback);
        break;
      case "number":
        config[field.name] = numberWithUnit(raw, field.unit) ?? field.default;
        break;
      case "choice":
        config[field.name] = raw;
        break;
      case "switch":
        config[field.name] = raw === SWITCH_ON;
        break;
    }
  }
  return config;
}
