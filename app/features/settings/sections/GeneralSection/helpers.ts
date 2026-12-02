import { formatRelativeTime, formatShortDate } from "@utils/formatters";

import { ADMIN_API_KEY_SCOPES, API_KEY_SCOPE_KEYS } from "./constants";
import type { ApiKeyScope, ApiKeyScopeKey, ApiKeyScopeOption } from "./types";

function isApiKeyScope(value: string): value is ApiKeyScope {
  return Object.hasOwn(API_KEY_SCOPE_KEYS, value);
}

function allScopeOptions(): ApiKeyScopeOption[] {
  return Object.keys(API_KEY_SCOPE_KEYS)
    .filter(isApiKeyScope)
    .map((scope) => ({ scope, key: API_KEY_SCOPE_KEYS[scope] }));
}

export function apiKeyScopeOptions(isAdmin: boolean): ApiKeyScopeOption[] {
  return allScopeOptions().filter((option) => isAdmin || !ADMIN_API_KEY_SCOPES.includes(option.scope));
}

export function orderedScopeKeys(scopes: readonly ApiKeyScope[]): ApiKeyScopeKey[] {
  return allScopeOptions()
    .filter((option) => scopes.includes(option.scope))
    .map((option) => option.key);
}

export function lastUsedTime(date: Date | null): string | null {
  return date ? formatRelativeTime(date) : null;
}

export function createdTime(date: Date): string {
  return formatShortDate(date);
}

function stripTrailingSlashes(url: string): string {
  let result = url;
  while (result.endsWith("/")) result = result.slice(0, -1);
  return result;
}

export function publicEndpoint(path: string, publicBaseUrl?: string): string {
  if (publicBaseUrl) return `${stripTrailingSlashes(publicBaseUrl)}${path}`;
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}
