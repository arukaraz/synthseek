"use client";

import { useHasPlayableTracks } from "@hooks/api";
import { memo, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { EMPTY_GENRES } from "../../constants";
import { useDetailPlayback } from "../../hooks/useDetailPlayback";
import { modalLayout, modalScrollArea } from "../../styles";
import { ArtistHoldingsWidget } from "../../widgets";
import { DetailHero } from "../DetailHero/DetailHero";
import type { LibraryArtistBodyProps } from "./types";

function LibraryArtistBodyComponent({ name, libraryArtistId, onClose }: LibraryArtistBodyProps) {
  const { t } = useTranslation("contentDetail");
  const source = useMemo(() => ({ kind: "artist" as const, artist: name }), [name]);
  const { data: playable } = useHasPlayableTracks(source);
  const { play, shuffle, radio, enqueue } = useDetailPlayback(onClose);

  const handlePlay = useCallback(() => play(source), [play, source]);
  const handleShuffle = useCallback(() => shuffle(source), [shuffle, source]);
  const handleStartRadio = useCallback(() => radio(source), [radio, source]);
  const handleEnqueue = useCallback(() => enqueue(source), [enqueue, source]);

  return (
    <div className={modalLayout()}>
      <DetailHero
        mode="artist"
        name={name}
        subtitle={t("review.noCatalogPage")}
        cover={null}
        genres={EMPTY_GENRES}
        requestState="inLibrary"
        showRequest={false}
        showInLibraryPill={false}
        socials={[]}
        onPlay={playable ? handlePlay : undefined}
        onShuffle={playable ? handleShuffle : undefined}
        onStartRadio={playable ? handleStartRadio : undefined}
        onEnqueue={playable ? handleEnqueue : undefined}
      />
      <div className={modalScrollArea()}>
        <ArtistHoldingsWidget libraryArtistId={libraryArtistId} />
      </div>
    </div>
  );
}

export const LibraryArtistBody = memo(LibraryArtistBodyComponent);
