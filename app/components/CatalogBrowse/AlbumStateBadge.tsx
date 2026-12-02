"use client";

import { RequestStatus } from "@api/__generated__/types";
import { TrackCountBadge } from "@components/TrackCountBadge";

import type { AlbumStateBadgeProps } from "./types";

export function AlbumStateBadge({ state }: AlbumStateBadgeProps) {
  if (!state.inLibrary && state.libraryTrackCount === 0) return null;

  return (
    <TrackCountBadge
      status={state.inLibrary ? RequestStatus.enum.complete : RequestStatus.enum.partially_complete}
      have={state.libraryTrackCount}
      total={state.totalTracks}
    />
  );
}
