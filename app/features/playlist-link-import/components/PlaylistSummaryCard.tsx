"use client";

import { artworkImage } from "@utils/artworkProxy";
import { formatTotalDuration } from "@utils/formatters";
import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

import { COVER_TILES } from "../constants";
import { coverTiles, listedDurationMs, readInFull } from "../helpers";
import {
  summaryCard,
  summaryCover,
  summaryCoverTile,
  summaryLink,
  summaryLinkIcon,
  summaryMeta,
  summaryName,
  summaryText,
} from "../styles";
import type { PlaylistSummaryCardProps } from "../types";

export function PlaylistSummaryCard({ preview, providerName }: PlaylistSummaryCardProps) {
  const { t } = useTranslation("library");
  const { item, tracks } = preview;
  const tiles = coverTiles(tracks);
  const duration = listedDurationMs(tracks);
  const meta = [
    item.subtitle,
    t("librarySource.linkImport.songs", { count: item.totalTracks }),
    readInFull(preview) && duration > 0 ? formatTotalDuration(duration) : null,
  ].filter((part) => part !== null && part !== "");

  return (
    <div className={summaryCard()}>
      <span className={summaryCover({ mosaic: tiles.length === COVER_TILES })} aria-hidden="true">
        {tiles.map((src, index) => (
          <span key={`${src}-${index}`} className={summaryCoverTile()}>
            <Image {...artworkImage(src)} alt="" fill sizes="48px" className="object-cover" />
          </span>
        ))}
      </span>
      <div className={summaryText()}>
        <p className={summaryName()} title={item.name}>
          {item.name}
        </p>
        <p className={summaryMeta()}>{meta.join(" · ")}</p>
      </div>
      {item.externalUrl ? (
        <a href={item.externalUrl} target="_blank" rel="noopener noreferrer" className={summaryLink()}>
          {t("librarySource.detail.openIn", { provider: providerName })}
          <ExternalLink className={summaryLinkIcon()} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
