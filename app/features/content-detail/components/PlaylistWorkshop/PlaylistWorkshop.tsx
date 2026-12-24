"use client";

import { usePlaylistDetail } from "@hooks/api/queries/content-detail";

import { failedToLoad } from "../../helpers";
import { ManualPlaylistWorkshop } from "./ManualPlaylistWorkshop";
import { SmartPlaylistWorkshop } from "./SmartPlaylistWorkshop";
import { WorkshopHeader } from "./WorkshopHeader";
import { WorkshopLayout } from "./WorkshopLayout";
import type { PlaylistWorkshopProps } from "./types";

export function PlaylistWorkshop(props: PlaylistWorkshopProps) {
  const { target, onExit } = props;
  const playlistQuery = usePlaylistDetail({ playlistId: target.id, enabled: true });
  const { data: playlist } = playlistQuery;

  if (!playlist) {
    return (
      <WorkshopLayout
        initialTab="tracks"
        failed={failedToLoad(playlistQuery)}
        header={
          <WorkshopHeader
            name={target.name}
            cover={target.cover}
            trackCount={0}
            minutes={0}
            inLibrary={0}
            onExit={onExit}
          />
        }
        details={null}
        main={null}
        side={null}
      />
    );
  }

  return playlist.smart ? (
    <SmartPlaylistWorkshop {...props} playlist={playlist} smart={playlist.smart} />
  ) : (
    <ManualPlaylistWorkshop {...props} playlist={playlist} />
  );
}
