"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { TicketLink } from "@components/TicketLink";
import {
  isFarShow,
  showDateLabel,
  showDayNumber,
  showDistanceLabel,
  showMonthLabel,
  showStatusLabel,
  showTown,
} from "@utils/show-format";

import { ARTIST_SHOWS_PREVIEW } from "../../constants";
import {
  purchaseRoot,
  showCopy,
  showDateBlock,
  showDateDay,
  showDateMonth,
  showList,
  showMeta,
  showRow,
  showsMore,
  showsSourceNote,
  showVenue,
} from "../../styles";
import type { ArtistShowListProps } from "./types";

export function ArtistShowList({ shows, hasCity, sourceName }: ArtistShowListProps) {
  const { t } = useTranslation("follows");
  const [expanded, setExpanded] = useState(false);
  const listed = expanded ? shows : shows.slice(0, ARTIST_SHOWS_PREVIEW);

  return (
    <div className={purchaseRoot()}>
      <ul className={showList()}>
        {listed.map((show) => {
          const town = showTown(show);
          const details = [showStatusLabel(show), showDistanceLabel(show, hasCity)].filter((part) => part !== null);
          return (
            <li key={show.id} className={showRow({ far: isFarShow(show, hasCity) })}>
              <span className={showDateBlock()}>
                <span className={showDateMonth()}>{showMonthLabel(show.date)}</span>
                <span className={showDateDay()}>{showDayNumber(show.date)}</span>
              </span>
              <span className={showCopy()}>
                <span className={showVenue()}>{show.venue ?? town}</span>
                {show.venue !== null && town.length > 0 ? <span className={showMeta()}>{town}</span> : null}
                {details.length > 0 ? <span className={showMeta()}>{details.join(" · ")}</span> : null}
              </span>
              <TicketLink url={show.url} artistName={show.artistName} date={showDateLabel(show.date)} compact />
            </li>
          );
        })}
      </ul>
      {shows.length > ARTIST_SHOWS_PREVIEW ? (
        <button
          type="button"
          className={showsMore()}
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? t("shows.showLess") : t("shows.allDates", { count: shows.length })}
        </button>
      ) : null}
      <p className={showsSourceNote()}>
        <Info aria-hidden />
        {t("shows.sourceNote", { source: sourceName })}
      </p>
    </div>
  );
}
