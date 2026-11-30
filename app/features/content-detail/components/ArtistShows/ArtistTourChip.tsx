"use client";

import { Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useArtistShows } from "@hooks/api/queries/concerts/useArtistShows";
import { useShowsLocation } from "@hooks/api/queries/concerts/useShowsLocation";

import { ARTIST_SHOWS_SECTION_ID } from "../../constants";
import { tourChip } from "../../styles";
import type { ArtistTourChipProps } from "./types";

export function ArtistTourChip({ catalogArtistId }: ArtistTourChipProps) {
  const { t } = useTranslation("follows");
  const { data } = useArtistShows(catalogArtistId);
  const location = useShowsLocation();
  const shows = data?.shows ?? [];
  if (shows.length === 0) return null;
  const ranged = (location.data?.radiusKm ?? null) !== null;
  const near = ranged ? shows.filter((show) => show.near).length : 0;

  return (
    <button
      type="button"
      className={tourChip()}
      onClick={() => document.getElementById(ARTIST_SHOWS_SECTION_ID)?.scrollIntoView({ block: "start" })}
    >
      <Ticket aria-hidden />
      {near > 0 ? t("shows.onTourNear", { count: near }) : t("shows.onTour")}
    </button>
  );
}
