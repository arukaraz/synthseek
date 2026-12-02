import { CatalogSkeletonTile } from "./CatalogSkeletonTile";
import { SKELETON_SHELF_TILES } from "./constants";
import { shelf, skeletonBlock, skeletonRow } from "./styles";
import type { CatalogShelfSkeletonProps } from "./types";

export function CatalogShelfSkeleton({ round = false }: CatalogShelfSkeletonProps) {
  return (
    <div className={shelf()} aria-hidden data-cy="catalog-shelf-skeleton">
      <span className={skeletonBlock({ shape: "heading" })} />
      <div className={skeletonRow()}>
        {Array.from({ length: SKELETON_SHELF_TILES }, (_, index) => (
          <CatalogSkeletonTile key={index} round={round} wide={false} />
        ))}
      </div>
    </div>
  );
}
