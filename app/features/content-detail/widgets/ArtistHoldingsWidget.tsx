"use client";

import { useArtistHoldings } from "@hooks/api/queries/useArtistHoldings";
import { artworkImage } from "@utils/artworkProxy";
import { formatTrackDuration } from "@utils/formatters";
import { Disc3 } from "lucide-react";
import Image from "next/image";
import { memo } from "react";
import { useTranslation } from "react-i18next";

import { DetailEmpty, DetailSection } from "../components/DetailSection";
import { HOLDINGS_SHOWN } from "../constants";
import { failedToLoad } from "../helpers";
import {
  holdingsCover,
  holdingsList,
  holdingsMeta,
  holdingsMore,
  holdingsRow,
  holdingsSongRow,
  holdingsSongs,
  holdingsSongsLabel,
  holdingsSongTime,
  holdingsSongTitle,
  holdingsText,
  holdingsTitle,
} from "../styles";
import type { ArtistHoldingsWidgetProps } from "../types";

function ArtistHoldingsWidgetComponent({ libraryArtistId }: ArtistHoldingsWidgetProps) {
  const { t } = useTranslation("contentDetail");
  const query = useArtistHoldings(libraryArtistId);
  const albums = query.data?.albums ?? [];
  const songs = query.data?.songs ?? [];

  return (
    <DetailSection
      title={t("sections.holdings")}
      isLoading={query.isLoading}
      errorMessage={failedToLoad(query) ? t("loadFailed") : null}
      skeletonHeight="h-32"
      count={
        query.data
          ? t("holdings.count", {
              songs: t("holdings.songCount", { count: songs.length }),
              albums: t("holdings.albumCount", { count: albums.length }),
            })
          : undefined
      }
    >
      {albums.length === 0 && songs.length === 0 ? <DetailEmpty message={t("holdings.empty")} /> : null}
      {albums.length > 0 ? (
        <ul className={holdingsList()}>
          {albums.slice(0, HOLDINGS_SHOWN).map((album) => (
            <li key={album.id} className={holdingsRow()}>
              <span className={holdingsCover()}>
                {album.cover ? (
                  <Image {...artworkImage(album.cover)} alt="" fill sizes="48px" className="object-cover" />
                ) : (
                  <Disc3 className="size-5" aria-hidden />
                )}
              </span>
              <span className={holdingsText()}>
                <span className={holdingsTitle()}>{album.name}</span>
                <span className={holdingsMeta()}>
                  {album.releaseDate.length >= 4
                    ? t("holdings.albumMeta", { year: album.releaseDate.slice(0, 4), count: album.songCount })
                    : t("holdings.albumMetaNoYear", { count: album.songCount })}
                </span>
              </span>
            </li>
          ))}
          {albums.length > HOLDINGS_SHOWN ? (
            <li className={holdingsMore()}>{t("holdings.more", { count: albums.length - HOLDINGS_SHOWN })}</li>
          ) : null}
        </ul>
      ) : null}
      {songs.length > 0 ? (
        <div className={holdingsSongs()}>
          <span className={holdingsSongsLabel()}>{t("holdings.songs")}</span>
          {songs.slice(0, HOLDINGS_SHOWN).map((song) => (
            <div key={song.id} className={holdingsSongRow()}>
              <span className={holdingsSongTitle()}>
                {song.title}
                <span className={holdingsMeta()}> · {song.albumName}</span>
              </span>
              <span className={holdingsSongTime()}>{formatTrackDuration(song.durationMs)}</span>
            </div>
          ))}
          {songs.length > HOLDINGS_SHOWN ? (
            <span className={holdingsMore()}>{t("holdings.more", { count: songs.length - HOLDINGS_SHOWN })}</span>
          ) : null}
        </div>
      ) : null}
    </DetailSection>
  );
}

export const ArtistHoldingsWidget = memo(ArtistHoldingsWidgetComponent);
