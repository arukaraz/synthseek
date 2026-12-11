import i18n from "@locale";

export function formatYear(dateString: string | null | undefined): string {
  if (!dateString) return "";
  return dateString.split("-")[0] || "";
}

export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return i18n.t("common:relativeTime.yearsAgo", { count: years });
  if (months > 0) return i18n.t("common:relativeTime.monthsAgo", { count: months });
  if (weeks > 0) return i18n.t("common:relativeTime.weeksAgo", { count: weeks });
  if (days > 0) return i18n.t("common:relativeTime.daysAgo", { count: days });
  if (hours > 0) return i18n.t("common:relativeTime.hoursAgo", { count: hours });
  if (minutes > 0) return i18n.t("common:relativeTime.minutesAgo", { count: minutes });
  return i18n.t("common:relativeTime.justNow");
}

export function formatTimeUntil(date: Date): string {
  const diff = date.getTime() - Date.now();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return i18n.t("common:relativeTime.inYears", { count: years });
  if (months > 0) return i18n.t("common:relativeTime.inMonths", { count: months });
  if (weeks > 0) return i18n.t("common:relativeTime.inWeeks", { count: weeks });
  if (days > 0) return i18n.t("common:relativeTime.inDays", { count: days });
  if (hours > 0) return i18n.t("common:relativeTime.inHours", { count: hours });
  if (minutes > 0) return i18n.t("common:relativeTime.inMinutes", { count: minutes });
  return i18n.t("common:relativeTime.soon");
}

export function formatElapsed(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return i18n.t("common:elapsed.seconds", { count: seconds });

  const hours = Math.floor(minutes / 60);
  if (hours < 1) return i18n.t("common:elapsed.minutes", { count: minutes });

  const days = Math.floor(hours / 24);
  if (days < 1) return i18n.t("common:elapsed.hours", { count: hours });

  return i18n.t("common:elapsed.days", { count: days });
}

export function formatDuration(start: Date, end?: Date): string | null {
  if (!end) return null;

  const diff = end.getTime() - start.getTime();
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString(i18n.language, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString(i18n.language, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatWeekdayDateTime(date: Date): string {
  return date.toLocaleString(i18n.language, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatCount(value: number): string {
  return value.toLocaleString(i18n.language);
}

export function formatCompactCount(value: number): string {
  return new Intl.NumberFormat(i18n.language, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatHour(date: Date): string {
  return date.toLocaleTimeString(i18n.language, { hour: "numeric" });
}

export function formatTimeOfDay(date: Date): string {
  return date.toLocaleTimeString(i18n.language, { hour: "numeric", minute: "2-digit" });
}

export function formatWeekday(date: Date, width: "short" | "long"): string {
  return date.toLocaleDateString(i18n.language, { weekday: width });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString(i18n.language, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const CALENDAR_DATE_LENGTH = 10;

export function isoDayOf(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calendarDateOf(value: string): Date | null {
  const head = value.slice(0, CALENDAR_DATE_LENGTH);
  const [year, month, day] = head.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return isoDayOf(date) === head ? date : null;
}

export function formatCalendarDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = calendarDateOf(value);
  return date === null ? null : formatDate(date);
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString(i18n.language, {
    year: "2-digit",
    month: "numeric",
    day: "numeric",
  });
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString(i18n.language, {
    year: "numeric",
    month: "short",
  });
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

export interface BytesParts {
  value: string;
  unit: (typeof BYTE_UNITS)[number];
}

export function formatBytesParts(bytes: number): BytesParts {
  if (!Number.isFinite(bytes) || bytes <= 0) return { value: "0", unit: "B" };
  if (bytes < 1024) return { value: `${Math.round(bytes)}`, unit: "B" };
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < BYTE_UNITS.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return { value: value.toFixed(1), unit: BYTE_UNITS[unitIndex] };
}

export function formatBytes(bytes: number): string {
  const { value, unit } = formatBytesParts(bytes);
  return `${value} ${unit}`;
}

export function formatTrackDuration(durationMs: number): string {
  const minutes = Math.floor(durationMs / 60000);
  const seconds = Math.floor((durationMs % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatTotalDuration(durationMs: number): string {
  const totalMinutes = Math.round(durationMs / 60000);
  if (totalMinutes < 60) return i18n.t("common:totalDuration.minutes", { count: totalMinutes });
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return i18n.t("common:totalDuration.hoursMinutes", { hours, minutes });
}

export function titleCase(str: string): string {
  if (!str) return str;
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
