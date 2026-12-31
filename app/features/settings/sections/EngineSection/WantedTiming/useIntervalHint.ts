import { useTranslation } from "react-i18next";

import { sameInterval } from "./helpers";
import type { RetryInterval } from "./types";

export function useIntervalHint() {
  const { t } = useTranslation("settings");

  return (value: RetryInterval, fallback: RetryInterval | undefined): string | null => {
    if (fallback === undefined) return t("wanted.timing.added");
    if (sameInterval(value, fallback)) return null;
    return t("wanted.timing.default", { value: t(`wanted.timing.span.${fallback.unit}`, { count: fallback.value }) });
  };
}
