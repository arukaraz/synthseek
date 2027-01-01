"use client";

import { useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";

import { describeSources } from "./helpers";
import { fitNotice } from "./styles";
import type { PresetSongsNoticeProps } from "./types";

export function PresetSongsNotice({ fit, action }: PresetSongsNoticeProps) {
  const { t } = useTranslation("search");

  return (
    <Notice variant="warning" title={t("config.fit.songsTitle")}>
      <div className={fitNotice()} data-cy="preset-fit-songs">
        <span>{t("config.fit.songsText", { sources: describeSources(fit.sources, t), format: fit.format })}</span>
        {action}
      </div>
    </Notice>
  );
}
