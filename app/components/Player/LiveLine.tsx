"use client";

import { cn } from "@utils/cn";
import { useTranslation } from "react-i18next";

import { liveBadge, liveLine, liveLineText, liveNotResponding } from "./styles";
import type { LiveLineProps } from "./types";

export function LiveLine({ live, text, textClassName }: LiveLineProps) {
  const { t } = useTranslation("player");

  return (
    <span className={liveLine()}>
      <span className={cn(liveLineText(), textClassName)}>{text}</span>
      {live.status === "failed" ? (
        <span className={liveNotResponding()}>{t("live.notResponding")}</span>
      ) : (
        <span className={liveBadge()}>{t("live.badge")}</span>
      )}
    </span>
  );
}
