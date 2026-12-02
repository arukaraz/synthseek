"use client";

import { ContentType } from "@api/__generated__/types";
import {
  CatalogGrid,
  CatalogGridSkeleton,
  CatalogTrackList,
  CatalogTrackListSkeleton,
} from "@components/CatalogBrowse";
import { Button } from "@components/ui/Button";
import { EmptyState } from "@components/ui/EmptyState";
import { Switch } from "@components/ui/Switch";
import { useSearchPage } from "@hooks/api";
import { Inbox } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { GenreNotice, SearchFailure } from "../SearchFeedback";
import { TYPE_SKELETON_ROWS } from "./constants";
import { canHideOwned, hiddenOfPages, stateOfPages, tilesOfPages, tracksOfPages } from "./helpers";
import { endNote, footer, hiddenNote, hideOwnedLabel, toolbar, typeResults } from "./styles";
import type { SearchTypeResultsProps } from "./types";

export function SearchTypeResults({ query, type }: SearchTypeResultsProps) {
  const { t } = useTranslation("search");
  const switchId = useId();
  const [hideOwned, setHideOwned] = useState(false);
  const ownable = canHideOwned(type);
  const search = useSearchPage(query, type, ownable && hideOwned, true);

  if (search.isLoading)
    return type === ContentType.enum.track ? (
      <CatalogTrackListSkeleton rows={TYPE_SKELETON_ROWS} />
    ) : (
      <CatalogGridSkeleton />
    );
  if (search.isError || !search.data)
    return <SearchFailure error={search.error} onRetry={() => void search.refetch()} />;

  const pages = search.data.pages;
  const tracks = tracksOfPages(pages);
  const tiles = tilesOfPages(pages);
  const states = stateOfPages(pages);
  const hidden = hiddenOfPages(pages);
  const shown = tracks.length + tiles.length;
  const classification = pages[0]?.classification;

  return (
    <div className={typeResults({ stale: search.isPlaceholderData })} data-cy={`search-type-${type}`}>
      {classification ? <GenreNotice classification={classification} /> : null}

      {ownable ? (
        <div className={toolbar()}>
          <label htmlFor={switchId} className={hideOwnedLabel()}>
            <Switch id={switchId} checked={hideOwned} onCheckedChange={setHideOwned} />
            {t("results.hideOwned")}
          </label>
          {hidden > 0 ? <p className={hiddenNote()}>{t("results.hidden", { count: hidden })}</p> : null}
        </div>
      ) : null}

      {shown === 0 && hidden > 0 && search.hasNextPage ? null : shown === 0 ? (
        <EmptyState
          icon={Inbox}
          title={hidden > 0 ? t("results.emptyState.allOwned.title") : t("results.emptyState.noResults.title")}
          description={
            hidden > 0 ? t("results.emptyState.allOwned.description") : t("results.emptyState.noResults.description")
          }
        />
      ) : type === ContentType.enum.track ? (
        <CatalogTrackList tracks={tracks} states={states.tracks} label={t("results.filters.track")} />
      ) : (
        <CatalogGrid items={tiles} albumStates={states.albums} />
      )}

      {shown > 0 || hidden > 0 ? (
        <div className={footer()}>
          {search.hasNextPage ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void search.fetchNextPage()}
              disabled={search.isFetchingNextPage}
              data-cy="search-load-more"
            >
              {search.isFetchingNextPage ? t("results.loadingMore") : t("results.loadMore")}
            </Button>
          ) : (
            <p className={endNote()} data-cy="search-end">
              {pages.at(-1)?.capped === true ? t("results.endCapped", { count: shown + hidden }) : t("results.end")}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
