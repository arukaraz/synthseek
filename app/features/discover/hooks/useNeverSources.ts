import { useMemo } from "react";

import { useLibraryPlaylists } from "@hooks/api/queries/library/useLibraryPlaylists";
import { useSmartPlaylistNevers } from "@hooks/api/queries/playlists/useSmartPlaylistNevers";
import { useMyWidgets } from "@hooks/api/queries/widgets/useMyWidgets";

import { neverCount } from "../components/NeverInclude/helpers";
import type { NeverSource } from "../components/NeverInclude/types";

export function useNeverSources(excludeSource: string | null) {
  const library = useLibraryPlaylists({}, true);
  const smartIds = useMemo(
    () => (library.items ?? []).filter((item) => item.smart && item.id !== excludeSource).map((item) => item.id),
    [library.items, excludeSource]
  );
  const details = useSmartPlaylistNevers(smartIds);
  const widgets = useMyWidgets();

  const playlists: NeverSource[] = details.flatMap((detail) => {
    const smart = detail.data?.smart;
    if (!detail.data || smart?.kind !== "set" || !smart.set.never || neverCount(smart.set.never) === 0) return [];
    return [{ id: detail.data.id, name: detail.data.name, never: smart.set.never }];
  });
  const fromWidgets: NeverSource[] = (widgets.data ?? []).flatMap((widget) => {
    const { query } = widget;
    if (widget.id === excludeSource || query.type !== "playlists" || !query.never) return [];
    return neverCount(query.never) === 0 ? [] : [{ id: widget.id, name: widget.meta.name, never: query.never }];
  });

  return { playlists, widgets: fromWidgets };
}
