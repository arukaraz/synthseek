import { skeletonBlock, tile, tileCover } from "./styles";
import type { CatalogSkeletonTileProps } from "./types";

export function CatalogSkeletonTile({ round, wide }: CatalogSkeletonTileProps) {
  return (
    <div className={tile({ wide })}>
      <div className={tileCover({ round })}>
        <span className={skeletonBlock({ shape: "cover" })} />
      </div>
      <span className={skeletonBlock({ shape: "title", width: "wide" })} />
      <span className={skeletonBlock({ width: "narrow" })} />
    </div>
  );
}
