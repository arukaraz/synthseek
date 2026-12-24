"use client";

import { useSavePlaylistName } from "@hooks/api/mutations/playlists/useSavePlaylistName";
import type { PlaylistDetail } from "@hooks/api/queries/playlists/types";
import { useCallback } from "react";

import type { SaveName } from "../components/PlaylistWorkshop/types";
import { useDescriptionDraft } from "./useDescriptionDraft";
import { usePlaylistNameDraft } from "./usePlaylistNameDraft";

export function useSavedIdentity(playlist: PlaylistDetail) {
  const rename = useSavePlaylistName();
  const { id, name } = playlist;
  const saveName = useCallback<SaveName>((next) => rename({ playlistId: id, name: next }), [rename, id]);
  const saveDescription = useCallback(
    (description: string) => rename({ playlistId: id, name, description }),
    [rename, id, name]
  );

  const nameDraft = usePlaylistNameDraft(name, saveName);
  const description = useDescriptionDraft(playlist.description ?? "", saveDescription);

  return { nameDraft, description };
}
