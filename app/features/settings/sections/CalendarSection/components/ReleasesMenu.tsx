"use client";

import { useTranslation } from "react-i18next";

import { KindSwitchRow } from "./KindSwitchRow";
import { ReleaseTypesStrip } from "./ReleaseTypesStrip";
import type { ReleasesMenuProps } from "./types";

export function ReleasesMenu({ shown, onShownChange }: ReleasesMenuProps) {
  const { t } = useTranslation("follows");

  return (
    <>
      <KindSwitchRow
        label={t("filters.showOnCalendar")}
        description={t("filters.releasesFrom")}
        checked={shown}
        onChange={onShownChange}
      />
      <ReleaseTypesStrip />
    </>
  );
}
