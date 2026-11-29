"use client";

import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";

import { readInFull } from "../helpers";
import { loadedBlock, previewNote, previewNoteIcon } from "../styles";
import type { PreviewLoadedProps } from "../types";
import { PlaylistSummaryCard } from "./PlaylistSummaryCard";
import { PreviewTrackList } from "./PreviewTrackList";
import { SyncSwitchRow } from "./SyncSwitchRow";

export function PreviewLoaded({ preview, providerName, syncEnabled, onSyncChange }: PreviewLoadedProps) {
  const { t } = useTranslation("library");
  const notes = [
    preview.item.imported ? t("librarySource.linkImport.alreadyImported") : null,
    preview.unavailable > 0 ? t("librarySource.linkImport.unavailable", { count: preview.unavailable }) : null,
    readInFull(preview) ? null : t("librarySource.linkImport.firstPage", { count: preview.tracks.length }),
  ].filter((note) => note !== null);

  return (
    <div className={loadedBlock()}>
      <PlaylistSummaryCard preview={preview} providerName={providerName} />
      {notes.map((note) => (
        <p key={note} className={previewNote()}>
          <Info className={previewNoteIcon()} aria-hidden="true" />
          {note}
        </p>
      ))}
      <PreviewTrackList name={preview.item.name} tracks={preview.tracks} />
      <SyncSwitchRow enabled={syncEnabled} onChange={onSyncChange} />
    </div>
  );
}
