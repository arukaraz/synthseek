"use client";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { COARSE_POINTER_QUERY } from "@hooks/ui/constants";
import { useMediaQuery } from "@hooks/ui/useMediaQuery";
import { useTranslation } from "react-i18next";

export function ExtraSongInfo() {
  const { t } = useTranslation("contentDetail");
  const touch = useMediaQuery(COARSE_POINTER_QUERY);

  return (
    <InfoTooltip
      description={t("extraSong.description")}
      triggerLabel={t("extraSong.trigger")}
      trigger={touch ? "click" : "hover"}
      side="top"
      align="start"
    />
  );
}
