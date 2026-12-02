import { CatalogSkeletonTile } from "./CatalogSkeletonTile";
import { SKELETON_GRID_TILES } from "./constants";
import { grid } from "./styles";

export function CatalogGridSkeleton() {
  return (
    <div className={grid()} aria-hidden data-cy="catalog-grid-skeleton">
      {Array.from({ length: SKELETON_GRID_TILES }, (_, index) => (
        <CatalogSkeletonTile key={index} round={false} wide />
      ))}
    </div>
  );
}
