import type { Show, ShowCity } from "@hooks/api/queries/concerts/types";
import i18n from "@locale";

const CIVIL_DATE_PARTS = 3;

function present(part: string | null): part is string {
  return part !== null && part.length > 0;
}

export function showTown(show: Show): string {
  return [show.city, show.countryCode].filter(present).join(", ");
}

export function showPlace(show: Show): string {
  return [show.venue, showTown(show)].filter(present).join(" · ");
}

export function showStatusLabel(show: Show): string | null {
  if (show.status !== "scheduled") return i18n.t(`follows:shows.status.${show.status}`);
  return show.isNew ? i18n.t("follows:shows.status.new") : null;
}

export function showDistanceLabel(show: Show, hasCity: boolean): string | null {
  if (!hasCity) return null;
  if (!show.near) return i18n.t("follows:shows.outside");
  if (show.distanceKm !== null) return i18n.t("follows:shows.kmAway", { km: Math.round(show.distanceKm) });
  return show.inCity ? i18n.t("follows:shows.inYourCity") : null;
}

export function isFarShow(show: Show, hasCity: boolean): boolean {
  return hasCity && !show.near;
}

export function radiusLabel(radiusKm: number | null): string {
  return radiusKm === null ? i18n.t("follows:shows.anywhere") : i18n.t("follows:shows.km", { km: radiusKm });
}

export function cityLabel(city: ShowCity): string {
  return [city.name, city.region, city.countryCode].filter(present).join(", ");
}

function civilDate(day: string): Date | null {
  const parts = day.split("-").map(Number);
  const [year, month, date] = parts;
  if (parts.length !== CIVIL_DATE_PARTS || year === undefined || month === undefined || date === undefined) return null;
  const parsed = new Date(Date.UTC(year, month - 1, date));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDay(day: string, options: Intl.DateTimeFormatOptions): string {
  const date = civilDate(day);
  return date === null ? day : new Intl.DateTimeFormat(i18n.language, { ...options, timeZone: "UTC" }).format(date);
}

export function showDateLabel(day: string): string {
  return formatDay(day, { month: "short", day: "numeric", year: "numeric" });
}

export function showMonthLabel(day: string): string {
  return formatDay(day, { month: "short" });
}

export function showDayNumber(day: string): string {
  return formatDay(day, { day: "numeric" });
}

export function showDateLine(show: Show): string {
  const line = i18n.t("follows:shows.on", { date: showDateLabel(show.date) });
  const status = showStatusLabel(show);
  return status === null ? line : `${line} · ${status}`;
}
