"use client";

import { useTranslation } from "react-i18next";

import { useArtistPairs } from "@hooks/api/queries/useArtistPairs";

import { cardDescription, cardDivider, dupTrackTitle } from "../../styles";
import { ArtistPairRow } from "./ArtistPairRow";
import { artistPairsSection } from "./styles";

export function ArtistPairsList() {
  const { t } = useTranslation("settings");
  const pairs = useArtistPairs();
  const all = pairs.data?.pairs ?? [];

  if (all.length === 0) return null;

  return (
    <>
      <section className={artistPairsSection()} aria-labelledby="artist-pairs-title">
        <div className="flex flex-col gap-1">
          <h3 id="artist-pairs-title" className={dupTrackTitle()}>
            {t("libraryScan.artistPairs.title", { count: all.length })}
          </h3>
          <p className={cardDescription()}>{t("libraryScan.artistPairs.description")}</p>
        </div>
        {all.map((pair) => (
          <ArtistPairRow key={pair.id} pair={pair} />
        ))}
      </section>
      <div role="separator" className={cardDivider()} />
    </>
  );
}
