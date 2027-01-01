"use client";

import { useTranslation } from "react-i18next";

import { HashLink, inlineLink } from "@components/HashLink";
import { Notice } from "@components/ui/Notice";
import { presetFitOf } from "@features/search/components/ConfigRequestModal/formatFit";
import { describeSources } from "@features/search/components/ConfigRequestModal/helpers";
import { useDownloadSourcesAvailability, useMyRequestPreset } from "@hooks/api";

import { SERVER_PRESET_HREF } from "../constants";

export function ServerPresetNotice() {
  const { t } = useTranslation("settings");
  const { t: tSearch } = useTranslation("search");
  const { data: mine } = useMyRequestPreset();
  const { data: availability } = useDownloadSourcesAvailability();
  const fit = presetFitOf(mine?.server, availability);

  if (fit?.kind !== "blocked") return null;

  return (
    <Notice variant="warning" title={t("requestPreset.fit.serverTitle")}>
      <span data-cy="server-preset-blocked">
        {t("requestPreset.fit.serverText", { sources: describeSources(fit.sources, tSearch), format: fit.format })}
      </span>
      <HashLink href={SERVER_PRESET_HREF} className={inlineLink({ className: "self-start" })}>
        {t("requestPreset.member.editServerPreset")}
      </HashLink>
    </Notice>
  );
}
