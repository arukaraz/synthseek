import { useCallback, useState } from "react";

import { useAddTracksToPlaylist } from "@hooks/api/mutations/playlists/useAddTracksToPlaylist";
import { useCreatePlaylist } from "@hooks/api/mutations/playlists/useCreatePlaylist";

import type { PlacedPlaylist, PlaylistHandoff, PlaylistTarget } from "../types";

export function usePlaylistHandoff(): PlaylistHandoff {
  const [target, setTarget] = useState<PlaylistTarget | null>(null);
  const [newName, setNewName] = useState<string | null>(null);
  const [includeHeld, setIncludeHeld] = useState(true);
  const [placed, setPlaced] = useState<PlacedPlaylist | null>(null);
  const addTracks = useAddTracksToPlaylist();
  const createPlaylist = useCreatePlaylist();

  const remainingOf = (trackIds: readonly string[]): string[] => {
    const done = new Set(placed?.trackIds ?? []);
    return trackIds.filter((id) => !done.has(id));
  };

  const record = (id: string, name: string, sent: readonly string[], created: boolean) => {
    setPlaced((prev) => ({
      id,
      name,
      count: sent.length,
      created,
      trackIds: [...(prev?.trackIds ?? []), ...sent],
    }));
    setTarget({ kind: "existing", id, name });
  };

  const submit = (trackIds: readonly string[], name: string) => {
    const sent = remainingOf(trackIds);
    if (target === null || sent.length === 0) return;
    if (target.kind === "existing") {
      addTracks.mutate(
        { playlistId: target.id, trackIds: sent },
        { onSuccess: () => record(target.id, target.name, sent, false) }
      );
      return;
    }
    createPlaylist.mutate(
      { name: name.trim(), trackIds: sent },
      { onSuccess: (summary) => record(summary.id, summary.name, sent, true) }
    );
  };

  const canSubmit = (name: string) => target !== null && (target.kind === "existing" || name.trim().length > 0);

  const reset = useCallback(() => {
    setTarget(null);
    setNewName(null);
    setIncludeHeld(true);
    setPlaced(null);
  }, []);

  return {
    target,
    setTarget,
    newName,
    setNewName,
    includeHeld,
    setIncludeHeld,
    placed,
    remainingOf,
    submit,
    canSubmit,
    reset,
    isPending: addTracks.isPending || createPlaylist.isPending,
  };
}
