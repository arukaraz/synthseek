"use client";

import { useMemo } from "react";

import { useSavedIdentity } from "../../hooks/useSavedIdentity";
import { useWorkshopPlayback } from "../../hooks/useWorkshopPlayback";
import { totalMinutes, workshopTracks } from "./helpers";
import type { SmartFrameProps } from "./types";
import { WorkshopDetails } from "./WorkshopDetails";
import { WorkshopHeader } from "./WorkshopHeader";
import { WorkshopLayout } from "./WorkshopLayout";

export function SmartFrame({
  target,
  playlist,
  onExit,
  onClose,
  action,
  main,
  side,
  facts,
  versions,
  requestedTab,
}: SmartFrameProps) {
  const { nameDraft, description } = useSavedIdentity(playlist);
  const tracks = useMemo(() => workshopTracks(playlist.tracks), [playlist.tracks]);
  const minutes = useMemo(() => totalMinutes(tracks), [tracks]);
  const inLibrary = playlist.libraryTrackCount ?? 0;
  const playback = useWorkshopPlayback(target.id, onClose);

  return (
    <WorkshopLayout
      initialTab="rule"
      requestedTab={requestedTab}
      header={
        <WorkshopHeader
          name={nameDraft.shown}
          cover={playlist.cover ?? target.cover}
          trackCount={tracks.length}
          minutes={minutes}
          inLibrary={inLibrary}
          playback={playback}
          action={action}
          removal={{ playlistId: playlist.id, onDeleted: onClose }}
          onExit={onExit}
        />
      }
      main={{ tab: "rule", content: main }}
      side={{ tab: "preview", content: side }}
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
          type="smart"
          facts={facts}
          versions={versions}
          cover={playlist.cover}
          hasCustomCover={playlist.hasCustomCover}
          canEditTracks={false}
          limits={playlist.editLimits}
          trackCount={tracks.length}
          minutes={minutes}
          inLibrary={inLibrary}
          settleEdits={nameDraft.commit}
          onDeleted={onClose}
        />
      }
    />
  );
}
