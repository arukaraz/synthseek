"use client";

import { useTranslation } from "react-i18next";

import { formatTrackDuration } from "@utils/formatters";

import { detailsHint } from "../../styles";
import { FileHead } from "./FileHead";
import { PickingDetail } from "./PickingDetail";
import { PickOrFill } from "./PickOrFill";
import type { FileDeskProps } from "./types";

export function LengthDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");
  const conflict = file.identity_conflict;

  if (conflict === null) return <PickingDetail file={file} desk={desk} />;

  const song = { title: conflict.matched.title, artist: conflict.matched.artist };

  return (
    <>
      <FileHead file={file} />
      <p className={detailsHint()}>
        {file.match === null || file.duration_ms === null
          ? t("dropImport.length.hintPlain", song)
          : t("dropImport.length.hint", {
              ...song,
              fileLength: formatTrackDuration(file.duration_ms),
              songLength: formatTrackDuration(file.match.durationMs),
            })}
      </p>
      <PickOrFill file={file} desk={desk} hint={t("dropImport.length.pick")} closable={false} />
    </>
  );
}
