"use client";

import { Maximize2 } from "lucide-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { detailInitials } from "@features/content-detail";
import { useArtistIdentity, useArtistImage } from "@hooks/api/queries/content-detail";
import { shownArtistPhoto } from "@utils/artistPhoto";
import { artworkImage } from "@utils/artworkProxy";
import { formatCompactCount } from "@utils/formatters";

import {
  artistPairAvatar,
  artistPairAvatarButton,
  artistPairCover,
  artistPairCovers,
  artistPairFans,
  artistPairHolds,
  artistPairIdentity,
  artistPairName,
  artistPairNames,
  artistPairPanel,
  artistPairPanelActions,
} from "./styles";
import { pairedCatalogId } from "./helpers";
import type { ArtistPairPanelProps } from "./types";

export function ArtistPairPanel({ artist, label, keepHint, busy, onOpen, onKeep }: ArtistPairPanelProps) {
  const { t } = useTranslation("settings");
  const catalogArtistId = pairedCatalogId(artist);
  const identityQuery = useArtistIdentity({ catalogArtistId: catalogArtistId ?? "", artistName: artist.name });
  const identity = identityQuery.data;
  const byName = useArtistImage(artist.name, catalogArtistId === null);
  const image = shownArtistPhoto(
    catalogArtistId === null ? byName : { image: identity?.image, isLoading: identityQuery.isLoading },
    artist.covers[0]
  );
  const fans = identity?.catalogFans ?? null;
  const holds = t("libraryScan.artistPairs.holds", {
    tracks: t("libraryScan.artistPairs.tracks", { count: artist.trackCount }),
    albums: t("libraryScan.artistPairs.albums", { count: artist.albumCount }),
  });

  return (
    <div className={artistPairPanel()}>
      <div className={artistPairIdentity()}>
        <button
          type="button"
          className={artistPairAvatarButton()}
          onClick={onOpen}
          aria-label={t("libraryScan.artistPairs.openLabel", { name: label })}
        >
          <span className={artistPairAvatar()}>
            {image ? (
              <Image {...artworkImage(image)} alt="" fill sizes="96px" className="object-cover" />
            ) : (
              <span aria-hidden>{detailInitials(artist.name)}</span>
            )}
          </span>
        </button>
        <div className={artistPairNames()}>
          <span className={artistPairName()}>{artist.name}</span>
          {catalogArtistId === null ? (
            <span className={artistPairFans()}>{t("libraryScan.artistPairs.noCatalogPage")}</span>
          ) : fans ? (
            <span className={artistPairFans()}>
              {t("libraryScan.artistPairs.catalogFans", {
                fans: formatCompactCount(fans.fans),
                provider: fans.provider,
              })}
            </span>
          ) : null}
          <span className={artistPairHolds()}>{holds}</span>
        </div>
      </div>
      {artist.covers.length > 0 ? (
        <div className={artistPairCovers()} aria-hidden>
          {artist.covers.map((cover) => (
            <span key={cover} className={artistPairCover()}>
              <Image {...artworkImage(cover)} alt="" fill sizes="48px" className="object-cover" />
            </span>
          ))}
        </div>
      ) : null}
      <div className={artistPairPanelActions()}>
        <Button variant="secondary" size="sm" className="w-full" onClick={onOpen}>
          <Maximize2 aria-hidden />
          {t("libraryScan.artistPairs.openArtist")}
        </Button>
        <Button size="sm" className="w-full" disabled={busy} onClick={onKeep} aria-label={keepHint}>
          {t("libraryScan.artistPairs.keepThisOne")}
        </Button>
      </div>
    </div>
  );
}
