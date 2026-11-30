"use client";

import { MapPin } from "lucide-react";

import { ImageWithFallback } from "@components/ImageWithFallback";
import { TicketLink } from "@components/TicketLink";
import { cn } from "@utils/cn";
import { isFarShow, showDateLabel, showDateLine, showDistanceLabel, showPlace } from "@utils/show-format";

import {
  releaseActions,
  releaseCard,
  releaseCardList,
  releaseCopy,
  releaseMeta,
  releaseTitle,
  showCover,
  showDistance,
  showEntry,
} from "../styles";
import type { ShowCardsProps } from "./types";

export function ShowCards({ shows, hasCity }: ShowCardsProps) {
  return (
    <ul className={releaseCardList()}>
      {shows.map((show) => {
        const far = isFarShow(show, hasCity);
        const distance = showDistanceLabel(show, hasCity);
        return (
          <li key={show.id} className={releaseCard()}>
            <span className={showCover()}>
              <ImageWithFallback src={show.artistImage} alt="" fill sizes="48px" />
            </span>
            <span className={cn(releaseCopy(), showEntry({ far }))}>
              <span className={releaseTitle()}>{show.artistName}</span>
              <span className={releaseMeta()}>{showPlace(show)}</span>
              <span className={releaseMeta()}>{showDateLine(show)}</span>
              {distance === null ? null : (
                <span className={showDistance({ far })}>
                  <MapPin aria-hidden />
                  {distance}
                </span>
              )}
            </span>
            <span className={releaseActions()}>
              <TicketLink url={show.url} artistName={show.artistName} date={showDateLabel(show.date)} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
