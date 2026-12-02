"use client";

import { ContentType } from "@api/__generated__/types";
import { CatalogShelf, CatalogTrackList } from "@components/CatalogBrowse";
import { EmptyState } from "@components/ui/EmptyState";
import { useSearchOverview } from "@hooks/api";
import { Inbox } from "lucide-react";
import { useTranslation } from "react-i18next";

import { GenreNotice, SearchFailure } from "../SearchFeedback";
import { OVERVIEW_TRACKS } from "./constants";
import { hasAnyResult, topItemOf, withoutTop } from "./helpers";
import { OverviewSkeleton } from "./OverviewSkeleton";
import { leadHeader, leadSection, leadTitle, overview, overviewLead, seeAll } from "./styles";
import { TopResult } from "./TopResult";
import type { SearchOverviewProps } from "./types";

export function SearchOverview({ query, onSeeAll }: SearchOverviewProps) {
  const { t } = useTranslation("search");
  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useSearchOverview(query, true);

  if (isLoading) return <OverviewSkeleton />;

  if (isError || !data) return <SearchFailure error={error} onRetry={() => void refetch()} />;

  const { results, state, classification } = data;

  if (!hasAnyResult(results)) {
    return (
      <div className={overview()}>
        <GenreNotice classification={classification} />
        <EmptyState
          icon={Inbox}
          title={t("results.emptyState.noResults.title")}
          description={t("results.emptyState.noResults.description")}
        />
      </div>
    );
  }

  const top = topItemOf(results, data.topResult);
  const tracks = withoutTop(results.tracks?.items ?? [], top).slice(0, OVERVIEW_TRACKS);

  return (
    <div className={overview({ stale: isPlaceholderData })} data-cy="search-overview">
      <GenreNotice classification={classification} />

      <div className={overviewLead()}>
        {top ? (
          <TopResult
            item={top}
            exact={data.topResult?.exact === true}
            trackState={top.type === ContentType.enum.track ? state.tracks[top.id] : undefined}
            albumState={top.type === ContentType.enum.album ? state.albums[top.id] : undefined}
          />
        ) : null}
        {tracks.length > 0 ? (
          <section className={leadSection()} aria-labelledby="search-songs">
            <div className={leadHeader()}>
              <h2 id="search-songs" className={leadTitle()}>
                {t("results.filters.track")}
              </h2>
              <button type="button" className={seeAll()} onClick={() => onSeeAll(ContentType.enum.track)}>
                {t("results.seeAllShort")}
              </button>
            </div>
            <CatalogTrackList tracks={tracks} states={state.tracks} label={t("results.filters.track")} columns="two" />
          </section>
        ) : null}
      </div>

      <CatalogShelf
        title={t("results.filters.artist")}
        items={withoutTop(results.artists?.items ?? [], top)}
        albumStates={state.albums}
        eager
        onSeeAll={() => onSeeAll(ContentType.enum.artist)}
      />
      <CatalogShelf
        title={t("results.filters.album")}
        items={withoutTop(results.albums?.items ?? [], top)}
        albumStates={state.albums}
        onSeeAll={() => onSeeAll(ContentType.enum.album)}
      />
      <CatalogShelf
        title={t("results.filters.playlist")}
        items={withoutTop(results.playlists?.items ?? [], top)}
        albumStates={state.albums}
        onSeeAll={() => onSeeAll(ContentType.enum.playlist)}
      />
    </div>
  );
}
