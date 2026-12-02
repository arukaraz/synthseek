"use client";

import { CatalogShelfSkeleton, CatalogTrackListSkeleton } from "@components/CatalogBrowse";

import { GENRE_SONGS_PREVIEW } from "../constants";
import { genreSections } from "../styles";

export function ContentSkeleton() {
  return (
    <div className={genreSections()} aria-hidden data-cy="genre-skeleton">
      <CatalogTrackListSkeleton rows={GENRE_SONGS_PREVIEW} />
      <CatalogShelfSkeleton round />
      <CatalogShelfSkeleton />
      <CatalogShelfSkeleton />
    </div>
  );
}
