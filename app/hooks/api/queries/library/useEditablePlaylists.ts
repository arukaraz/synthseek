import { EDITABLE_PLAYLISTS_INPUT } from "./constants";
import { isEditablePlaylist } from "./helpers";
import type { LibraryPlaylistItem } from "./types";
import { useLibraryPlaylists } from "./useLibraryPlaylists";

export function useEditablePlaylists(enabled: boolean): { items: LibraryPlaylistItem[]; isLoading: boolean } {
  const playlists = useLibraryPlaylists(EDITABLE_PLAYLISTS_INPUT, enabled);
  return { items: (playlists.items ?? []).filter(isEditablePlaylist), isLoading: playlists.isLoading };
}
