"use client";

import { Music } from "lucide-react";

import { artworkProxySrc } from "@utils/artworkProxy";

import { MOSAIC_TILES } from "../constants";
import { mosaic, mosaicFallback, mosaicTile } from "../styles";
import type { CoverMosaicProps } from "../types";

export function CoverMosaic({ covers }: CoverMosaicProps) {
  const span = covers.length < MOSAIC_TILES;
  const shown = span ? covers.slice(0, 1) : covers;

  return (
    <div className={mosaic()} aria-hidden="true">
      {shown.length === 0 ? (
        <span className={mosaicFallback()}>
          <Music className="size-6" />
        </span>
      ) : (
        shown.map((cover) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={cover} src={artworkProxySrc(cover)} alt="" loading="lazy" className={mosaicTile({ span })} />
        ))
      )}
    </div>
  );
}
