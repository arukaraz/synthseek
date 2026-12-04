"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CatalogTrackPicker } from "@components/CatalogTrackPicker";
import { Button } from "@components/ui/Button";

import {
  missingThumb,
  missingTitle,
  notFoundLine,
  notFoundPicker,
  notFoundRow,
  trackArtist,
  trackInfo,
} from "../styles";
import type { NotFoundRowProps } from "../types";

export function NotFoundRow({ entry, onPick }: NotFoundRowProps) {
  const { t } = useTranslation("library");
  const [searching, setSearching] = useState(false);
  const { track } = entry;

  return (
    <li className={notFoundRow()}>
      <div className={notFoundLine()}>
        <div className={missingThumb()} aria-hidden="true" />
        <div className={trackInfo()}>
          <span className={missingTitle()}>{track.title}</span>
          <span className={trackArtist()}>{track.artist}</span>
        </div>
        {searching ? null : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSearching(true)}
            aria-label={t("jspfImport.review.findItAria", { title: track.title })}
          >
            {t("jspfImport.review.findIt")}
          </Button>
        )}
      </div>
      {searching ? (
        <div className={notFoundPicker()}>
          <CatalogTrackPicker
            initialQuery={`${track.artist} ${track.title}`.trim()}
            onPick={onPick}
            onClose={() => setSearching(false)}
          />
        </div>
      ) : null}
    </li>
  );
}
