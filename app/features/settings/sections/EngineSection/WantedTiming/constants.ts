import type { ReleaseAge, RetryInterval, RetryUnit } from "./types";

export const HOURS_PER_UNIT: Record<RetryUnit, number> = { hours: 1, days: 24 };

export const MAX_INTERVAL: Record<RetryUnit, number> = { hours: 720, days: 365 };

export const MAX_RETRY_ROWS = 5;

export const MAX_REFUSED_RETRIES = 20;

export const RETRY_UNITS: readonly RetryUnit[] = ["hours", "days"];

export const RELEASE_AGES: readonly ReleaseAge[] = ["month", "quarter", "year", "older"];

export const FIRST_ADDED_RETRY: RetryInterval = { value: 1, unit: "days" };
