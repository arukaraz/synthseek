"use client";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { useTranslation } from "react-i18next";

export function ExtraSongInfo() {
  const { t } = useTranslation("contentDetail");

  return (
    <InfoTooltip
      description={t("extraSong.description")}
      triggerLabel={t("extraSong.trigger")}
      side="top"
      align="start"
    />
  );
}
