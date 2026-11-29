"use client";

import { Switch } from "@components/ui/Switch";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { syncDescription, syncLabel, syncRow } from "../styles";
import type { SyncSwitchRowProps } from "../types";

export function SyncSwitchRow({ enabled, onChange }: SyncSwitchRowProps) {
  const { t } = useTranslation("library");
  const labelId = useId();
  const descriptionId = useId();

  return (
    <div className={syncRow()}>
      <div>
        <p id={labelId} className={syncLabel()}>
          {t("librarySource.syncConfig.keepInSync")}
        </p>
        <p id={descriptionId} className={syncDescription()}>
          {t("librarySource.syncConfig.keepInSyncDesc", { type: t("librarySource.type.playlistLower") })}
        </p>
      </div>
      <Switch checked={enabled} onCheckedChange={onChange} aria-labelledby={labelId} aria-describedby={descriptionId} />
    </div>
  );
}
