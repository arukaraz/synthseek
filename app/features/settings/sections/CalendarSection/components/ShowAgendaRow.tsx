"use client";

import { MapPin } from "lucide-react";

import { ImageWithFallback } from "@components/ImageWithFallback";
import { TicketLink } from "@components/TicketLink";
import { cn } from "@utils/cn";
import { isFarShow, showDateLabel, showDistanceLabel, showPlace, showStatusLabel } from "@utils/show-format";

import {
  listActions,
  listColumn,
  listRow,
  releaseCopy,
  releaseMeta,
  releaseTitle,
  showCover,
  showDistance,
  showEntry,
} from "../styles";
import type { ShowAgendaRowProps } from "./types";

export function ShowAgendaRow({ show, hasCity, layout }: ShowAgendaRowProps) {
  const far = isFarShow(show, hasCity);
  const distance = showDistanceLabel(show, hasCity);
  const status = showStatusLabel(show);
  const inline = layout === "narrow" ? [status, distance].filter((part) => part !== null) : [];

  return (
    <div role="listitem" className={listRow()}>
      <span className={showCover()}>
        <ImageWithFallback src={show.artistImage} alt="" fill sizes="48px" />
      </span>
      <span className={cn(releaseCopy(), showEntry({ far }))}>
        <span className={releaseTitle()}>{show.artistName}</span>
        <span className={releaseMeta()}>{showPlace(show)}</span>
        {inline.length > 0 ? <span className={releaseMeta()}>{inline.join(" · ")}</span> : null}
      </span>
      {layout === "wide" ? <span className={listColumn({ width: "md" })}>{status}</span> : null}
      {layout === "narrow" ? null : (
        <span className={listColumn({ width: "lg" })}>
          {distance === null ? null : (
            <span className={showDistance({ far })}>
              <MapPin aria-hidden />
              {distance}
            </span>
          )}
        </span>
      )}
      <span className={listActions({ layout })}>
        <TicketLink
          url={show.url}
          artistName={show.artistName}
          date={showDateLabel(show.date)}
          compact={layout !== "wide"}
        />
      </span>
    </div>
  );
}
