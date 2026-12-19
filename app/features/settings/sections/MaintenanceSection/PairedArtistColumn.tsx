"use client";

import { useTranslation } from "react-i18next";

import { dupTrackMeta, dupTrackTitle } from "../../styles";
import type { PairedArtistColumnProps } from "./types";

export function PairedArtistColumn({ artist }: PairedArtistColumnProps) {
  const { t } = useTranslation("settings");
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className={dupTrackTitle()}>{artist.name}</span>
      <span className={dupTrackMeta()}>
        {t("libraryScan.artistPairs.holds", {
          tracks: t("libraryScan.artistPairs.tracks", { count: artist.trackCount }),
          albums: t("libraryScan.artistPairs.albums", { count: artist.albumCount }),
        })}
      </span>
      {artist.mbid ? (
        <span className={dupTrackMeta()}>{t("libraryScan.artistPairs.mbid", { id: artist.mbid })}</span>
      ) : null}
      {artist.catalogArtistIds.length > 0 ? (
        <span className={dupTrackMeta()}>
          {t("libraryScan.artistPairs.catalog", { ids: artist.catalogArtistIds.join(", ") })}
        </span>
      ) : null}
    </div>
  );
}
