"use client";

import { Reorder } from "framer-motion";
import { ListMusic } from "lucide-react";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { arrangeTracks, ignoreEvent, nudged } from "./helpers";
import { tracksList, workshopTrackScroll } from "./styles";
import type { DraftTracksProps } from "./types";
import { useRevealAddedRow } from "./useRevealAddedRow";
import { WorkshopEmpty } from "./WorkshopEmpty";
import { WorkshopTrackRow } from "./WorkshopTrackRow";

export function DraftTracks({ tracks, search, onChange }: DraftTracksProps) {
  const { t } = useTranslation("contentDetail");
  const scroller = useRef<HTMLDivElement | null>(null);
  const ids = useMemo(() => tracks.map((track) => track.requestId), [tracks]);
  const arrange = (next: string[]) => onChange(arrangeTracks(tracks, next));
  useRevealAddedRow(ids, scroller, true);

  return (
    <div ref={scroller} className={workshopTrackScroll()}>
      {search}
      {tracks.length === 0 ? (
        <WorkshopEmpty icon={ListMusic} message={t("workshop.tracks.empty")} />
      ) : (
        <Reorder.Group axis="y" values={ids} onReorder={arrange} as="ul" className={tracksList()}>
          {tracks.map((track, position) => (
            <WorkshopTrackRow
              key={track.requestId}
              track={track}
              position={position}
              presence="absent"
              editable
              selectable={false}
              selected={false}
              onSelect={ignoreEvent}
              onRemove={() => onChange(tracks.filter((entry) => entry.requestId !== track.requestId))}
              onNudge={(delta) => arrange(nudged(ids, track.requestId, delta))}
              onDrop={ignoreEvent}
              onArtistNavigate={ignoreEvent}
              onRetry={ignoreEvent}
              isRetrying={false}
            />
          ))}
        </Reorder.Group>
      )}
    </div>
  );
}
