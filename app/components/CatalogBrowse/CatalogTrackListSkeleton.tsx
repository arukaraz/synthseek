import { skeletonBlock, trackAction, trackCover, trackList, trackRow, trackText } from "./styles";
import type { CatalogTrackListSkeletonProps } from "./types";

export function CatalogTrackListSkeleton({ rows, columns }: CatalogTrackListSkeletonProps) {
  return (
    <div className={trackList({ columns })} aria-hidden data-cy="catalog-track-skeleton">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={trackRow()}>
          <div className={trackCover()}>
            <span className={skeletonBlock({ shape: "cover" })} />
          </div>
          <div className={trackText()}>
            <span className={skeletonBlock({ shape: "title", width: "wide" })} />
          </div>
          <span className={skeletonBlock({ shape: "duration" })} />
          <div className={trackAction()}>
            <span className={skeletonBlock({ shape: "action" })} />
          </div>
        </div>
      ))}
    </div>
  );
}
