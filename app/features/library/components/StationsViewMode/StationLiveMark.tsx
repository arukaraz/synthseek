"use client";

import { AudioLines } from "lucide-react";
import { useTranslation } from "react-i18next";

import { stationMarkOf } from "./helpers";
import { stationMark, stationMarkIcon } from "./styles";
import type { StationLiveMarkProps } from "./types";

export function StationLiveMark({ status }: StationLiveMarkProps) {
  const { t } = useTranslation("player");
  const mark = stationMarkOf(status);

  if (mark === null) return null;
  if (mark === "failed") return <span className={stationMark({ tone: "failed" })}>{t("live.notResponding")}</span>;

  return (
    <span className={stationMark({ tone: "live" })}>
      <AudioLines className={stationMarkIcon()} aria-hidden />
      {t("live.badge")}
    </span>
  );
}
