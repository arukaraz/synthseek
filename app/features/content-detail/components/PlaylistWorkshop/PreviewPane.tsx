"use client";

import { useSmartPreview } from "@hooks/api/queries/playlists/useSmartPreview";
import { useDebounce } from "@hooks/ui/useDebounce";
import { useTranslation } from "react-i18next";

import { PREVIEW_DEBOUNCE_MS } from "./constants";
import { PreviewShell } from "./PreviewShell";
import type { PreviewPaneProps } from "./types";
import { VersionPreviewPane } from "./VersionPreviewPane";

export function PreviewPane({ playlistId, set, onBan, version = null }: PreviewPaneProps) {
  const { t } = useTranslation("contentDetail");
  const settled = useDebounce(set, { delay: PREVIEW_DEBOUNCE_MS });
  const query = useSmartPreview(playlistId, version ? null : settled);

  if (version && playlistId !== null) return <VersionPreviewPane playlistId={playlistId} preview={version} />;

  return (
    <PreviewShell
      subtitle={t("workshop.preview.subtitle")}
      playlistId={playlistId}
      version={null}
      tracks={query.data?.tracks ?? []}
      loading={query.isLoading}
      onBan={onBan}
    />
  );
}
