"use client";

import { Button } from "@components/ui/Button";
import { usePlaylistVersions, usePlaylistVersionTracks } from "@hooks/api/queries/playlists/useVersions";
import { formatShortDate } from "@utils/formatters";
import { Check, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PreviewShell } from "./PreviewShell";
import { actionButton, previewBar, previewBarActions, previewBarText } from "./styles";
import type { VersionPaneProps } from "./types";

export function VersionPreviewPane({ playlistId, preview }: VersionPaneProps) {
  const { t } = useTranslation("contentDetail");
  const versions = usePlaylistVersions(playlistId, true);
  const query = usePlaylistVersionTracks(playlistId, preview.version);
  const tracks = query.data?.tracks ?? [];
  const entry = versions.data?.versions.find((version) => version.version === preview.version);
  const differing = tracks.filter(
    (track) => track.requestId === null || !preview.currentRequestIds.has(track.requestId)
  ).length;

  return (
    <PreviewShell
      subtitle={t("workshop.preview.versionSub", {
        version: preview.version,
        date: entry ? formatShortDate(new Date(entry.createdAt)) : "",
        count: tracks.length,
      })}
      playlistId={playlistId}
      version={preview.version}
      tracks={tracks}
      loading={query.isLoading}
      bar={
        <div className={previewBar()}>
          <p className={previewBarText()}>{t("workshop.preview.differ", { count: differing })}</p>
          <div className={previewBarActions()}>
            <Button type="button" variant="ghost" size="sm" className={actionButton()} onClick={preview.onDiscard}>
              <X className="size-4" aria-hidden />
              {t("workshop.preview.discard")}
            </Button>
            <Button
              type="button"
              size="sm"
              className={actionButton()}
              disabled={preview.keeping || query.isLoading}
              onClick={preview.onKeep}
            >
              <Check className="size-4" aria-hidden />
              {t("workshop.preview.keep")}
            </Button>
          </div>
        </div>
      }
    />
  );
}
