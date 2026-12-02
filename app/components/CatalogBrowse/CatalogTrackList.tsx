"use client";

import { CatalogTrackRow } from "./CatalogTrackRow";
import { trackList } from "./styles";
import type { CatalogTrackListProps } from "./types";

export function CatalogTrackList({ tracks, states, label, columns }: CatalogTrackListProps) {
  if (tracks.length === 0) return null;

  return (
    <ul className={trackList({ columns })} aria-label={label}>
      {tracks.map((track, slot) => (
        <CatalogTrackRow key={track.id} track={track} state={states[track.id]} slot={slot} />
      ))}
    </ul>
  );
}
