"use client";

import { useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";
import { presetFitOf } from "@features/search/components/ConfigRequestModal/formatFit";
import { describeSources } from "@features/search/components/ConfigRequestModal/helpers";
import { PresetSongsNotice } from "@features/search/components/ConfigRequestModal/PresetSongsNotice";
import { useDownloadSourcesAvailability } from "@hooks/api";

import type { PresetFitNoticeProps } from "./types";

export function PresetFitNotice({ preset, copy }: PresetFitNoticeProps) {
  const { t } = useTranslation("settings");
  const { t: tSearch } = useTranslation("search");
  const { data: availability } = useDownloadSourcesAvailability();
  const fit = presetFitOf(preset, availability);

  if (fit === null) return null;
  if (fit.kind === "songs") return <PresetSongsNotice fit={fit} />;

  const title = tSearch("config.fit.blockedTitle", {
    sources: describeSources(fit.sources, tSearch),
    format: fit.format,
  });

  return (
    <Notice variant="warning" title={title}>
      <span data-cy="preset-fit">{t(`requestPreset.fit.${copy}`, { format: fit.format })}</span>
    </Notice>
  );
}
