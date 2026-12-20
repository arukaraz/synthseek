"use client";

import { Users } from "lucide-react";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@components/ui/EmptyState";
import { SectionLoading } from "@components/ui/SectionLoading";
import { useArtistPairs } from "@hooks/api/queries/useArtistPairs";

import { cardDescription, dupTrackTitle, settingsCard } from "../../styles";
import { ArtistPairRow } from "./ArtistPairRow";
import { artistPairsSection, statusLoadError } from "./styles";

export function ArtistPairsCard() {
  const { t } = useTranslation("settings");
  const pairs = useArtistPairs();
  const all = pairs.data?.pairs ?? [];

  return (
    <div className={settingsCard()}>
      {pairs.isLoading ? (
        <SectionLoading />
      ) : pairs.isError ? (
        <span className={statusLoadError()}>{t("libraryScan.artistPairs.loadError")}</span>
      ) : all.length === 0 ? (
        <EmptyState
          icon={Users}
          title={t("libraryScan.artistPairs.emptyTitle")}
          description={t("libraryScan.artistPairs.emptyBody")}
        />
      ) : (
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
      )}
    </div>
  );
}
