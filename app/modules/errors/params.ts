import { formatBytes, formatDateTime } from "@utils/formatters";

import type { AppErrorCode } from "./appCode";
import { ERROR_META } from "./constants";
import type { AppErrorParams, ErrorParamFormat } from "./types";

function formatParam(format: ErrorParamFormat | undefined, value: string | number): string | number {
  if (format === "bytes" && typeof value === "number") return formatBytes(value);
  if (format === "dateTime" && typeof value === "string") {
    const instant = new Date(value);
    return Number.isNaN(instant.getTime()) ? value : formatDateTime(instant);
  }
  return value;
}

export function formatErrorParams(appCode: AppErrorCode, params: AppErrorParams | null): AppErrorParams {
  if (params === null) return {};
  const meta = ERROR_META[appCode];
  const formats = meta?.params ?? {};
  const formatted = Object.fromEntries(
    Object.entries(params).map(([name, value]) => [name, formatParam(formats[name], value)])
  );
  const count = meta?.countParam === undefined ? undefined : params[meta.countParam];
  return typeof count === "number" ? { ...formatted, count } : formatted;
}
