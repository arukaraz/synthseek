"use client";

import { useHasPlayableTracks } from "@hooks/api";
import { useArtistIdentity, useArtistStats } from "@hooks/api/queries/content-detail";
import { useLidarrAvailable } from "@hooks/api/queries/useLidarrAvailable";
import { memo, useCallback, useMemo } from "react";

import { useContentDetailActions } from "../../ContentDetailActionsContext";
import { EMPTY_GENRES } from "../../constants";
import { useDetailPlayback } from "../../hooks/useDetailPlayback";
import { otherReviewSide } from "../../helpers";
import {
  ArtistDiscographyWidget,
  ArtistHoldingsWidget,
  ArtistIdentityWidget,
  ArtistShowsWidget,
  ArtistSimilarWidget,
  ArtistStatsWidget,
  ArtistSupportLinksWidget,
  ArtistTopTracksWidget,
} from "../../widgets";
import { ArtistTourChip } from "../ArtistShows";
import { DetailHero } from "../DetailHero/DetailHero";
import { FollowControl } from "../FollowControl";
import { buildSocialLinks } from "../DetailHero/helpers";
import { modalFullRow, modalGrid, modalLayout, modalMain, modalScrollArea, modalSide } from "../../styles";
import type { ArtistDetailBodyProps } from "./types";

function ArtistDetailBodyComponent({ target, onClose, onNavigate }: ArtistDetailBodyProps) {
  const { data: identity } = useArtistIdentity({ catalogArtistId: target.id, artistName: target.artistName });
  const { data: stats } = useArtistStats({
    artistName: target.artistName,
    mbid: identity?.mbid ?? null,
    catalogArtistId: target.id,
  });
  const { data: lidarr } = useLidarrAvailable();
  const source = useMemo(
    () => ({ kind: "artist" as const, artist: target.name, ...(target.id ? { catalogArtistId: target.id } : {}) }),
    [target.name, target.id]
  );
  const { data: playable } = useHasPlayableTracks(source);
  const { requestArtist } = useContentDetailActions();
  const { play, shuffle, radio, enqueue } = useDetailPlayback(onClose);

  const review = target.review;
  const mbid = identity?.mbid ?? null;
  const cover = identity?.image ?? target.cover;
  const genres = useMemo(() => stats?.genres ?? EMPTY_GENRES, [stats?.genres]);
  const socials = useMemo(() => buildSocialLinks(identity?.socials), [identity?.socials]);

  const handlePlay = useCallback(() => play(source), [play, source]);
  const handleShuffle = useCallback(() => shuffle(source), [shuffle, source]);
  const handleStartRadio = useCallback(() => radio(source), [radio, source]);
  const handleEnqueue = useCallback(() => enqueue(source), [enqueue, source]);

  const artistInput = useMemo(() => ({ id: target.id, name: target.name, cover }), [target.id, target.name, cover]);

  const handleRequest = useCallback(() => {
    requestArtist(artistInput);
  }, [requestArtist, artistInput]);

  const statsSlot = useMemo(
    () => <ArtistStatsWidget catalogArtistId={target.id} artistName={target.artistName} mbid={mbid} slot="stats" />,
    [target.id, target.artistName, mbid]
  );

  const showRequest = lidarr?.available === true;

  return (
    <div className={modalLayout()}>
      <DetailHero
        mode="artist"
        name={target.name}
        subtitle={null}
        cover={cover}
        genres={genres}
        requestState="request"
        onRequest={handleRequest}
        onPlay={playable ? handlePlay : undefined}
        onShuffle={playable ? handleShuffle : undefined}
        onStartRadio={playable ? handleStartRadio : undefined}
        onEnqueue={playable ? handleEnqueue : undefined}
        showRequest={showRequest}
        socials={socials}
        statsSlot={statsSlot}
        followSlot={<FollowControl catalogArtistId={target.id} artistName={target.name} />}
        badgeSlot={<ArtistTourChip catalogArtistId={target.id} />}
      />

      <div className={modalScrollArea()}>
        <div className={modalGrid()}>
          <div className={modalMain()}>
            <ArtistTopTracksWidget artist={artistInput} />
          </div>

          <div className={modalSide()}>
            {review ? <ArtistHoldingsWidget libraryArtistId={review.sides[review.current].libraryArtistId} /> : null}
            <ArtistStatsWidget catalogArtistId={target.id} artistName={target.artistName} mbid={mbid} slot="about" />
            <ArtistIdentityWidget catalogArtistId={target.id} artistName={target.artistName} />
            <ArtistShowsWidget catalogArtistId={target.id} />
            <ArtistSupportLinksWidget catalogArtistId={target.id} artistName={target.artistName} />
          </div>
        </div>

        <div className={modalFullRow()}>
          <ArtistDiscographyWidget
            catalogArtistId={target.id}
            artistName={target.artistName}
            onSelectAlbum={onNavigate}
          />
          <ArtistSimilarWidget
            catalogArtistId={target.id}
            artistName={target.artistName}
            onSelectArtist={onNavigate}
            markedName={review ? otherReviewSide(review).name : undefined}
          />
        </div>
      </div>
    </div>
  );
}

export const ArtistDetailBody = memo(ArtistDetailBodyComponent);
