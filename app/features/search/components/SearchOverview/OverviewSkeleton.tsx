import { CatalogShelfSkeleton, CatalogTrackListSkeleton } from "@components/CatalogBrowse";

import { OVERVIEW_TRACKS } from "./constants";
import { leadSection, overview, overviewLead, topActions, topCard, topCover, topSkeleton, topText } from "./styles";

export function OverviewSkeleton() {
  return (
    <div className={overview()} aria-hidden data-cy="search-overview-skeleton">
      <div className={overviewLead()}>
        <div className={topCard()}>
          <span className={topCover({ round: true })}>
            <span className={topSkeleton({ shape: "cover" })} />
          </span>
          <div className={topText()}>
            <span className={topSkeleton({ shape: "eyebrow" })} />
            <span className={topSkeleton({ shape: "name" })} />
            <span className={topSkeleton({ shape: "meta" })} />
          </div>
          <div className={topActions()}>
            <span className={topSkeleton({ shape: "pill" })} />
          </div>
        </div>
        <div className={leadSection()}>
          <span className={topSkeleton({ shape: "heading" })} />
          <CatalogTrackListSkeleton rows={OVERVIEW_TRACKS} columns="two" />
        </div>
      </div>
      <CatalogShelfSkeleton round />
      <CatalogShelfSkeleton />
      <CatalogShelfSkeleton />
    </div>
  );
}
