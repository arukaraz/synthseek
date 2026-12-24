"use client";

import { Reorder } from "framer-motion";
import { useTranslation } from "react-i18next";

import { arrangeTracks, ignoreEvent, nudged } from "./helpers";
import { tracksEmpty, tracksList, workshopScroll } from "./styles";
import type { DraftTracksProps } from "./types";
import { WorkshopTrackRow } from "./WorkshopTrackRow";

export function DraftTracks({ tracks, search, onChange }: DraftTracksProps) {
  const { t } = useTranslation("contentDetail");
  const ids = tracks.map((track) => track.requestId);
  const arrange = (next: string[]) => onChange(arrangeTracks(tracks, next));

  return (
    <div className={workshopScroll()}>
      {search}
      {tracks.length === 0 ? (
        <p className={tracksEmpty()}>{t("workshop.tracks.empty")}</p>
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
