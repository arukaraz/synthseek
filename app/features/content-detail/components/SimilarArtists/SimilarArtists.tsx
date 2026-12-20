"use client";

import Image from "next/image";
import { useTranslation } from "react-i18next";

import { artworkImage } from "@utils/artworkProxy";
import { cn } from "@utils/cn";

import { detailInitials, isSameArtistName } from "../../helpers";
import {
  railTrack,
  railWrap,
  similarAvatar,
  similarAvatarMarked,
  similarCard,
  similarImage,
  similarInitials,
  similarMark,
  similarName,
} from "../../styles";
import type { SimilarArtistsProps } from "./types";

export function SimilarArtists({ artists, onSelect, trackRef, markedName }: SimilarArtistsProps) {
  const { t } = useTranslation("contentDetail");
  return (
    <div className={railWrap()}>
      <div ref={trackRef} className={railTrack()}>
        {artists.map((artist) => {
          const marked = markedName !== undefined && isSameArtistName(artist.name, markedName);
          const content = (
            <>
              <div className={cn(similarAvatar(), marked && similarAvatarMarked())}>
                {artist.image ? (
                  <Image {...artworkImage(artist.image)} alt="" fill sizes="96px" className={similarImage()} />
                ) : (
                  <span aria-hidden className={similarInitials()}>
                    {detailInitials(artist.name)}
                  </span>
                )}
              </div>
              <span className={similarName()}>{artist.name}</span>
              {marked ? <span className={similarMark()}>{t("review.otherOne")}</span> : null}
            </>
          );

          if (artist.catalogArtistId) {
            return (
              <button key={artist.name} type="button" className={similarCard()} onClick={() => onSelect(artist)}>
                {content}
              </button>
            );
          }

          return (
            <div key={artist.name} className={similarCard()}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
