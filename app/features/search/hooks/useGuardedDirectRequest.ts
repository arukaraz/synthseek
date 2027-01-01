"use client";

import { ContentType } from "@api/__generated__/types";
import { useDownloadSourcesAvailability, useMyRequestPreset } from "@hooks/api";

import { presetFitOf } from "../components/ConfigRequestModal/formatFit";
import { opensDialogInstead } from "./helpers";
import type { DirectRequestDialogs, DirectRequestTarget } from "./types";
import { useDirectRequest } from "./useDirectRequest";

export function useGuardedDirectRequest(dialogs: DirectRequestDialogs) {
  const direct = useDirectRequest();
  const { data: mine } = useMyRequestPreset();
  const { data: availability } = useDownloadSourcesAvailability();
  const fit = presetFitOf(mine?.effective.preset, availability);

  const openDialog = ({ item, mode, tracks }: DirectRequestTarget) => {
    if (mode === "artist-tracks") dialogs.requestArtistTracksConfig(item, tracks ?? []);
    else if (item.type === ContentType.enum.playlist && tracks) dialogs.requestPlaylistConfig(item, tracks);
    else dialogs.requestContent(item);
  };

  const request = async (target: DirectRequestTarget) => {
    if (opensDialogInstead(fit, target)) openDialog(target);
    else await direct.request(target);
  };

  return { ...direct, request };
}
