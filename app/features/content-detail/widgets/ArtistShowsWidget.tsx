"use client";

import { useArtistShows } from "@hooks/api/queries/concerts/useArtistShows";
import { useShowsLocation } from "@hooks/api/queries/concerts/useShowsLocation";
import { memo } from "react";
import { useTranslation } from "react-i18next";

import { ArtistShowList, artistShowsEmptyText } from "../components/ArtistShows";
import { DetailEmpty, DetailSection } from "../components/DetailSection";
import { ARTIST_SHOWS_SECTION_ID } from "../constants";
import type { ArtistShowsWidgetProps } from "../types";

function ArtistShowsWidgetComponent({ catalogArtistId }: ArtistShowsWidgetProps) {
  const { t } = useTranslation("contentDetail");
  const { data } = useArtistShows(catalogArtistId);
  const location = useShowsLocation();
  if (!data || !data.following || data.source === null) return null;
  const hasCity = (location.data?.city ?? null) !== null;

  return (
    <div id={ARTIST_SHOWS_SECTION_ID}>
      <DetailSection title={t("sections.shows")} isLoading={false} count={data.shows.length || null}>
        {data.shows.length === 0 ? (
          <DetailEmpty message={artistShowsEmptyText(location.data)} />
        ) : (
          <ArtistShowList shows={data.shows} hasCity={hasCity} sourceName={data.source.name} />
        )}
      </DetailSection>
    </div>
  );
}

export const ArtistShowsWidget = memo(ArtistShowsWidgetComponent);
