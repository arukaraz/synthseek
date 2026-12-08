"use client";

import { useTranslation } from "react-i18next";

import {
  chip,
  groupInfo,
  groupTitle,
  resultImage,
  resultLine,
  resultRow,
  resultThumb,
} from "@features/unidentified-files/styles";

import { CoverThumb } from "./CoverThumb";
import { catalogCover } from "./helpers";
import type { AlbumEditionRowProps } from "./types";

export function AlbumEditionRow({ edition, picked, disabled, onPick }: AlbumEditionRowProps) {
  const { t } = useTranslation("library");

  return (
    <button type="button" className={resultRow({ picked })} aria-pressed={picked} disabled={disabled} onClick={onPick}>
      <span className={resultThumb()}>
        <CoverThumb cover={catalogCover(edition.image)} className={resultImage()} />
      </span>
      <span className={groupInfo()}>
        <span className={groupTitle()}>{edition.name}</span>
        <span className={resultLine()}>
          <span>{edition.artist}</span>
          {edition.year === null ? null : <span>{edition.year}</span>}
          <span>{t("dropImport.album.songs", { count: edition.trackCount })}</span>
        </span>
      </span>
      <span className={chip({ tone: edition.matched === edition.total ? "ok" : "warn" })}>
        {t("dropImport.album.editionFit", { matched: edition.matched, total: edition.total })}
      </span>
    </button>
  );
}
