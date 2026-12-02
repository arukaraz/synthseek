"use client";

import { CatalogShelf, CatalogTrackList } from "@components/CatalogBrowse";
import { EmptyState } from "@components/ui/EmptyState";
import { Switch } from "@components/ui/Switch";
import { useGenrePage } from "@hooks/api";
import { ListMusic } from "lucide-react";
import { useParams } from "next/navigation";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { GENRE_SONGS_PREVIEW } from "../constants";
import {
  genreBody,
  genreHidden,
  genrePage,
  genreSections,
  genreSwitchLabel,
  genreToolbar,
  songsHeader,
  songsSection,
  songsTitle,
  songsToggle,
} from "../styles";
import type { GenreView } from "../types";
import { ContentSkeleton } from "./ContentSkeleton";
import { GenreFailure } from "./GenreFailure";
import { GenreHeader } from "./GenreHeader";

export function GenreBrowseWidget() {
  const { t } = useTranslation("discover");
  const switchId = useId();
  const songsId = useId();
  const { categoryId: genreId } = useParams<{ categoryId: string }>();
  const [stored, setView] = useState<GenreView>({ genreId, hideOwned: false, allSongs: false });
  const view = stored.genreId === genreId ? stored : { genreId, hideOwned: false, allSongs: false };
  const { hideOwned, allSongs } = view;
  const setHideOwned = (next: boolean) => setView({ ...view, hideOwned: next });
  const toggleAllSongs = () => setView({ ...view, allSongs: !allSongs });
  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useGenrePage(genreId, hideOwned);

  const hidden = data ? data.hidden.tracks + data.hidden.albums : 0;
  const songs = data ? (allSongs ? data.tracks : data.tracks.slice(0, GENRE_SONGS_PREVIEW)) : [];
  const empty =
    data !== undefined && data.tracks.length + data.artists.length + data.albums.length + data.playlists.length === 0;

  return (
    <div className={genrePage()} data-cy="genre-page">
      <GenreHeader genre={data?.genre ?? null} />
      <div className={genreBody()}>
        {isLoading ? (
          <ContentSkeleton />
        ) : isError || !data ? (
          <GenreFailure error={error} onRetry={() => void refetch()} />
        ) : (
          <div className={genreSections({ stale: isPlaceholderData })}>
            <div className={genreToolbar()}>
              <label htmlFor={switchId} className={genreSwitchLabel()}>
                <Switch id={switchId} checked={hideOwned} onCheckedChange={setHideOwned} />
                {t("category.hideOwned")}
              </label>
              {hidden > 0 ? <p className={genreHidden()}>{t("category.hidden", { count: hidden })}</p> : null}
            </div>

            {songs.length > 0 ? (
              <section className={songsSection()} aria-labelledby={songsId}>
                <div className={songsHeader()}>
                  <h2 id={songsId} className={songsTitle()}>
                    {t("category.songsHeading")}
                  </h2>
                  {data.tracks.length > GENRE_SONGS_PREVIEW ? (
                    <button type="button" className={songsToggle()} onClick={toggleAllSongs}>
                      {allSongs
                        ? t("category.showFewerSongs")
                        : t("category.showAllSongs", { count: data.tracks.length })}
                    </button>
                  ) : null}
                </div>
                <CatalogTrackList tracks={songs} states={data.state.tracks} label={t("category.songsHeading")} />
              </section>
            ) : null}

            <CatalogShelf
              title={t("category.artistsHeading")}
              items={data.artists}
              albumStates={data.state.albums}
              eager
            />
            <CatalogShelf title={t("category.albumsHeading")} items={data.albums} albumStates={data.state.albums} />
            <CatalogShelf
              title={t("category.playlistsHeading")}
              items={data.playlists}
              albumStates={data.state.albums}
            />

            {empty ? (
              <EmptyState
                icon={ListMusic}
                title={hidden > 0 ? t("category.allOwnedTitle") : t("category.emptyTitle")}
                description={hidden > 0 ? t("category.allOwnedDescription") : t("category.emptyDescription")}
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
