"use client";

import { useTranslation } from "react-i18next";

import { trackList, trackListScroller } from "../styles";
import type { PreviewTrackListProps } from "../types";
import { PreviewTrackRow } from "./PreviewTrackRow";

export function PreviewTrackList({ name, tracks }: PreviewTrackListProps) {
  const { t } = useTranslation("library");

  return (
    <div
      className={trackListScroller()}
      role="region"
      tabIndex={0}
      aria-label={t("librarySource.linkImport.listLabel", { name })}
    >
      <ol className={trackList()}>
        {tracks.map((track, index) => (
          <PreviewTrackRow key={`${index}-${track.title}`} position={index + 1} track={track} />
        ))}
      </ol>
    </div>
  );
}
