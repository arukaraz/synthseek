"use client";

import { Ban } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PlaylistRowFigures, PlaylistRowIdentity } from "../PlaylistTracklist";
import { playlistRow } from "../PlaylistTracklist/styles";
import { previewTool } from "./styles";
import type { PreviewRowProps } from "./types";

export function PreviewRow({ track, position, onBan }: PreviewRowProps) {
  const { t } = useTranslation("contentDetail");
  const { requestId } = track;

  return (
    <li className={playlistRow({ current: false })}>
      <PlaylistRowIdentity track={track} position={position} presence="absent" />
      <PlaylistRowFigures track={track} />
      {onBan && requestId !== null ? (
        <button
          type="button"
          className={previewTool()}
          onClick={() => onBan(requestId)}
          aria-label={t("workshop.preview.never", { title: track.title })}
          title={t("workshop.preview.never", { title: track.title })}
        >
          <Ban className="size-4" aria-hidden />
        </button>
      ) : null}
    </li>
  );
}
