import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useNeverAlbumLabels, useNeverTrackLabels } from "@hooks/api/queries/playlists/useNeverLabels";

import type { NeverEntry } from "../components/NeverInclude/types";
import type { SetNeverList } from "../components/WidgetWorkshop/PlaylistSteps/types";

export function useNeverLabels(never: SetNeverList) {
  const { t } = useTranslation("widgets");
  const tracks = useNeverTrackLabels(never.tracks);
  const albums = useNeverAlbumLabels(never.albums);
  const titles = useMemo(
    () => new Map((tracks.data?.items ?? []).map((track) => [track.id, track.title])),
    [tracks.data]
  );

  return useCallback(
    ({ kind, value }: NeverEntry): string => {
      switch (kind) {
        case "track":
          return titles.get(value) ?? t("neverInclude.unknownTrack");
        case "album":
          return albums.data?.[value]?.name ?? t("neverInclude.unknownAlbum");
        case "rating":
          return t("neverInclude.starsOrLess", { count: Number(value) });
        case "artist":
        case "genre":
          return value;
      }
    },
    [albums.data, t, titles]
  );
}
