import type { WantedTiming } from "../../../types";
import { HOURS_PER_UNIT, RELEASE_AGES } from "./constants";
import type { NotFoundTiming, ReleaseAge, RetryInterval } from "./types";

function hoursOf(interval: RetryInterval): number {
  return interval.value * HOURS_PER_UNIT[interval.unit];
}

export function sameInterval(a: RetryInterval, b: RetryInterval): boolean {
  return a.value === b.value && a.unit === b.unit;
}

function sameSteps(a: RetryInterval[], b: RetryInterval[]): boolean {
  return a.length === b.length && a.every((step, index) => sameInterval(step, b[index]));
}

export function sameTiming(a: WantedTiming, b: WantedTiming): boolean {
  return (
    RELEASE_AGES.every((age) => sameInterval(a.notFound[age], b.notFound[age])) &&
    sameSteps(a.download, b.download) &&
    sameSteps(a.refused.steps, b.refused.steps) &&
    sameInterval(a.refused.then, b.refused.then) &&
    a.refused.stopAfter === b.refused.stopAfter
  );
}

export function settleAges(ages: NotFoundTiming, edited: ReleaseAge): NotFoundTiming {
  const next = { ...ages };
  const from = Math.max(1, RELEASE_AGES.indexOf(edited));
  for (let index = from; index < RELEASE_AGES.length; index += 1) {
    const newer = next[RELEASE_AGES[index - 1]];
    const age = RELEASE_AGES[index];
    if (hoursOf(next[age]) < hoursOf(newer)) next[age] = { ...newer };
  }
  return next;
}
