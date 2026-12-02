"use client";

import { ContentType } from "@api/__generated__/types";
import { ImageWithFallback } from "@components/ImageWithFallback";
import { useContentRequestFlow } from "@features/search/components/ContentRequestFlow";
import { useTranslation } from "react-i18next";

import { AlbumStateBadge } from "./AlbumStateBadge";
import { GRID_TILE_SIZES, TILE_SIZES } from "./constants";
import { tileCoverOf, tileLineOf } from "./helpers";
import { tile, tileCover, tileLine, tileName } from "./styles";
import type { CatalogTileProps } from "./types";

export function CatalogTile({ item, albumState, eager, wide }: CatalogTileProps) {
  const { t } = useTranslation("components");
  const { openForResult } = useContentRequestFlow();

  return (
    <button
      type="button"
      className={tile({ wide })}
      onClick={() => openForResult(item)}
      data-cy={`catalog-tile-${item.type}`}
    >
      <span className={tileCover({ round: item.type === ContentType.enum.artist })}>
        <ImageWithFallback
          src={tileCoverOf(item)}
          alt=""
          fill
          sizes={wide ? GRID_TILE_SIZES : TILE_SIZES}
          priority={eager}
        />
        {albumState ? <AlbumStateBadge state={albumState} /> : null}
      </span>
      <span className={tileName()}>{item.name}</span>
      <span className={tileLine()}>{tileLineOf(item, t)}</span>
    </button>
  );
}
