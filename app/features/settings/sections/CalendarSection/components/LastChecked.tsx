"use client";

import { useTranslation } from "react-i18next";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { useNow } from "@hooks/ui/useNow";

import { formatRelativeTime } from "@utils/formatters";

import { footerRow, lastChecked } from "../styles";
import type { LastCheckedProps } from "./types";

export function LastChecked({ lastCheckedAt, showsSource }: LastCheckedProps) {
  const { t } = useTranslation("follows");
  useNow();

  return (
    <div className={footerRow()}>
      <p className={lastChecked()}>
        {lastCheckedAt === null
          ? t("releases.notChecked")
          : t("releases.checked", { time: formatRelativeTime(lastCheckedAt) })}
        <InfoTooltip description={t("releases.checkInfo")} />
      </p>
      {showsSource === null ? null : <p>{t("shows.from", { source: showsSource })}</p>}
    </div>
  );
}
