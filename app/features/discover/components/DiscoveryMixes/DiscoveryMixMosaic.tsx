"use client";

import Image from "next/image";

import { artworkImage } from "@utils/artworkProxy";

import { mosaicLayout, mosaicTileSizes, tileGradient } from "./helpers";
import { mosaicFallback, mosaicGrid, mosaicImage, mosaicTile } from "./styles";
import type { DiscoveryMixMosaicProps } from "./types";

export function DiscoveryMixMosaic({ covers: images, fallbackSeed }: DiscoveryMixMosaicProps) {
  if (images.length === 0) {
    const background = tileGradient(fallbackSeed);
    return <div style={{ background }} className={mosaicFallback()} />;
  }

  const tiles = images.slice(0, 4);
  const layout = mosaicLayout(tiles.length);

  return (
    <div className={mosaicGrid({ layout })}>
      {tiles.map((url, index) => {
        const lead = layout === "three" && index === 0;
        return (
          <div key={`${fallbackSeed}-${index}`} className={mosaicTile({ lead })}>
            <Image {...artworkImage(url)} alt="" fill sizes={mosaicTileSizes(layout, lead)} className={mosaicImage()} />
          </div>
        );
      })}
    </div>
  );
}
