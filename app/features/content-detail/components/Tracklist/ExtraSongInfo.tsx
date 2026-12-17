"use client";

import { InfoTooltip } from "@components/ui/InfoTooltip";
import { useTapTrigger } from "@hooks/ui/useTapTrigger";
import { useTranslation } from "react-i18next";

export function ExtraSongInfo() {
  const { t } = useTranslation("contentDetail");
  const trigger = useTapTrigger();

  return (
    <InfoTooltip
      description={t("extraSong.description")}
      triggerLabel={t("extraSong.trigger")}
      trigger={trigger}
      side="top"
      align="start"
    />
  );
}
