"use client";

import { useTranslation } from "react-i18next";

import { lengthLabel, signedSeconds } from "@features/unidentified-files/helpers";
import {
  pickerResultRow,
  pickerThumb,
  trackArtist,
  trackInfo,
  trackMeta,
  trackTitle,
} from "@components/CatalogTrackPicker/styles";
import { PreviewButton } from "@components/ui/PreviewButton";
import { catalogPreviewClip, useTrackPreview } from "@hooks/ui/trackPreview";

import { CoverThumb } from "./CoverThumb";
import { catalogCover } from "./helpers";
import { songChipsBelow, songChipsBeside } from "./styles";
import type { SongLineProps } from "./types";

export function SongLine({
  trackId,
  title,
  artist,
  album,
  image,
  durationSeconds,
  hasPreview,
  fileSeconds,
  slot,
  chips,
  action,
}: SongLineProps) {
  const { t } = useTranslation("library");
  const preview = useTrackPreview(catalogPreviewClip(trackId, title, slot));
  const delta = fileSeconds === null ? null : fileSeconds - durationSeconds;

  return (
    <li className={pickerResultRow()}>
      <PreviewButton
        title={title}
        status={preview.status}
        clock={preview.clock}
        available={hasPreview}
        onToggle={preview.toggle}
      />
      <CoverThumb cover={catalogCover(image)} className={pickerThumb()} />
      <div className={trackInfo()}>
        <span className={trackTitle()}>{title}</span>
        <span className={trackArtist()}>{[artist, album].filter((part) => part.length > 0).join(" · ")}</span>
        {chips ? <span className={songChipsBelow()}>{chips}</span> : null}
      </div>
      {chips ? <span className={songChipsBeside()}>{chips}</span> : null}
      <span className={trackMeta()}>
        {lengthLabel(durationSeconds)}
        {delta === null ? null : ` · ${t("dropImport.song.seconds", { value: signedSeconds(delta) })}`}
      </span>
      {action}
    </li>
  );
}
