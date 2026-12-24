"use client";

import { SuggestedTracks } from "@components/SuggestedTracks";
import { useAddSuggestedTrack } from "@hooks/api/mutations/playlists/useAddSuggestedTrack";
import { useReorderPlaylistTracks } from "@hooks/api/mutations/playlists/useReorderPlaylistTracks";
import { usePlaylistSuggestionSeed } from "@hooks/api/queries/playlist-suggestions/usePlaylistSuggestionSeed";
import { useCallback, useMemo } from "react";

import { usePlaylistOrder } from "../../hooks/usePlaylistOrder";
import { useSavedIdentity } from "../../hooks/useSavedIdentity";
import { useTrackArtistNavigation } from "../../hooks/useTrackArtistNavigation";
import { useWorkshopPlayback } from "../../hooks/useWorkshopPlayback";
import { totalMinutes, workshopTracks } from "./helpers";
import { ManualSearch } from "./ManualSearch";
import { SuggestedEmpty } from "./SuggestedEmpty";
import { WorkshopDetails } from "./WorkshopDetails";
import { WorkshopHeader } from "./WorkshopHeader";
import { WorkshopLayout } from "./WorkshopLayout";
import { WorkshopTracks } from "./WorkshopTracks";
import type { SaveOrder, SavedWorkshopProps } from "./types";

export function ManualPlaylistWorkshop({ target, playlist, onExit, onClose, onNavigate }: SavedWorkshopProps) {
  const reorder = useReorderPlaylistTracks();
  const openTrackArtist = useTrackArtistNavigation(onNavigate);
  const { seed } = usePlaylistSuggestionSeed(playlist.id);
  const { add } = useAddSuggestedTrack({ playlistId: playlist.id, seed });
  const { nameDraft, description } = useSavedIdentity(playlist);

  const tracks = useMemo(() => workshopTracks(playlist.tracks), [playlist.tracks]);
  const minutes = useMemo(() => totalMinutes(tracks), [tracks]);
  const listedRequestIds = useMemo(() => new Set(tracks.map((track) => track.requestId)), [tracks]);
  const listedExternalIds = useMemo(() => new Set(tracks.map((track) => track.externalId)), [tracks]);
  const inLibrary = playlist.libraryTrackCount ?? 0;
  const suggestable = playlist.tracksLock === null;

  const save = useCallback<SaveOrder>(
    (trackIds, settled) => void reorder({ playlistId: target.id, trackIds }).then(settled),
    [reorder, target.id]
  );
  const order = usePlaylistOrder(tracks, save);
  const { commit: settleOrder } = order;
  const { commit: settleName } = nameDraft;
  const settleEdits = useCallback(async () => {
    await settleName();
    await settleOrder();
  }, [settleName, settleOrder]);
  const playback = useWorkshopPlayback(target.id, onClose, settleOrder);

  return (
    <WorkshopLayout
      initialTab="tracks"
      header={
        <WorkshopHeader
          name={nameDraft.shown}
          cover={playlist.cover ?? target.cover}
          trackCount={tracks.length}
          minutes={minutes}
          inLibrary={inLibrary}
          playback={playback}
          removal={{ playlistId: playlist.id, onDeleted: onClose }}
          onExit={onExit}
        />
      }
      main={{
        tab: "tracks",
        count: tracks.length,
        content: (
          <WorkshopTracks
            playlistId={playlist.id}
            order={order}
            lock={playlist.tracksLock}
            onArtistNavigate={openTrackArtist}
            onClose={onClose}
            search={
              suggestable ? (
                <ManualSearch
                  listedRequestIds={listedRequestIds}
                  listedExternalIds={listedExternalIds}
                  onAdd={(candidate) => void add(candidate.track)}
                />
              ) : undefined
            }
          />
        ),
      }}
      side={
        suggestable
          ? {
              tab: "suggested",
              content: tracks.length === 0 ? <SuggestedEmpty /> : <SuggestedTracks playlistId={playlist.id} />,
            }
          : null
      }
      details={
        <WorkshopDetails
          playlistId={playlist.id}
          name={nameDraft.shown}
          origin={playlist.origin}
          visibility={playlist.visibility}
          sourceProvider={playlist.sourceProvider}
          syncEnabled={playlist.syncEnabled}
          canRename={playlist.nameLock === null}
          nameDraft={nameDraft}
          description={description}
          descriptionMax={playlist.editLimits.descriptionChars}
          type="manual"
          facts={[]}
          cover={playlist.cover}
          hasCustomCover={playlist.hasCustomCover}
          canEditTracks={playlist.tracksLock === null}
          limits={playlist.editLimits}
          trackCount={tracks.length}
          minutes={minutes}
          inLibrary={inLibrary}
          settleEdits={settleEdits}
          onDeleted={onClose}
        />
      }
    />
  );
}
