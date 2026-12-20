"use client";

import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@components/ui/EmptyState";
import { IconButton } from "@components/ui/IconButton";
import { SectionLoading } from "@components/ui/SectionLoading";
import { useArtistPairs } from "@hooks/api/queries/useArtistPairs";
import { announce } from "@utils/announcer";

import { cardDescription, cardTitle, settingsCard } from "../../styles";
import { ArtistPairReview } from "./ArtistPairReview";
import {
  artistPairsHeader,
  artistPairsHeading,
  artistPairsPager,
  artistPairsPosition,
  artistPairsProgress,
  artistPairsProgressFill,
  artistPairsSection,
  progressStyle,
  statusLoadError,
} from "./styles";

export function ArtistPairsCard() {
  const { t } = useTranslation("settings");
  const pairs = useArtistPairs();
  const all = pairs.data?.pairs ?? [];
  const [position, setPosition] = useState(0);
  const index = Math.min(position, Math.max(all.length - 1, 0));
  const pair = all[index];
  const moveTo = (next: number) => {
    setPosition(next);
    announce(t("libraryScan.artistPairs.position", { index: next + 1, count: all.length }));
  };

  return (
    <div className={settingsCard()}>
      {pairs.isLoading ? (
        <SectionLoading />
      ) : pairs.isError ? (
        <span className={statusLoadError()}>{t("libraryScan.artistPairs.loadError")}</span>
      ) : pair === undefined ? (
        <EmptyState
          icon={Users}
          title={t("libraryScan.artistPairs.emptyTitle")}
          description={t("libraryScan.artistPairs.emptyBody")}
        />
      ) : (
        <section className={artistPairsSection()} aria-labelledby="artist-pairs-title">
          <div className={artistPairsHeader()}>
            <div className={artistPairsHeading()}>
              <h3 id="artist-pairs-title" className={cardTitle()}>
                {t("libraryScan.artistPairs.title", { count: all.length })}
              </h3>
              <p className={cardDescription()}>{t("libraryScan.artistPairs.description")}</p>
            </div>
            <div className={artistPairsPager()}>
              <span className={artistPairsPosition()}>
                {t("libraryScan.artistPairs.position", { index: index + 1, count: all.length })}
              </span>
              <IconButton
                icon={ChevronLeft}
                size="lg"
                aria-label={t("libraryScan.artistPairs.previous")}
                disabled={index === 0}
                onClick={() => moveTo(index - 1)}
              />
              <IconButton
                icon={ChevronRight}
                size="lg"
                aria-label={t("libraryScan.artistPairs.next")}
                disabled={index === all.length - 1}
                onClick={() => moveTo(index + 1)}
              />
            </div>
          </div>
          <div className={artistPairsProgress()} aria-hidden>
            <span className={artistPairsProgressFill()} style={progressStyle((index + 1) / all.length)} />
          </div>
          <ArtistPairReview
            key={pair.id}
            pair={pair}
            onSkip={() => moveTo(all.length > 1 ? (index + 1) % all.length : 0)}
          />
        </section>
      )}
    </div>
  );
}
