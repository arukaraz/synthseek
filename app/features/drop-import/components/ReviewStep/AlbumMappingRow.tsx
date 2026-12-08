"use client";

import { useTranslation } from "react-i18next";

import { lengthLabel, signedSeconds } from "@features/unidentified-files/helpers";
import {
  chip,
  mappingFile,
  mappingLength as sharedMappingLength,
  mappingRow as sharedMappingRow,
  mappingSelect,
} from "@features/unidentified-files/styles";
import { cn } from "@utils/cn";

import { albumTrackOf, secondsOf, withinSameLength } from "./helpers";
import { mappingFileName, mappingLength, mappingName, mappingRow } from "./styles";
import type { AlbumMappingRowProps } from "./types";

export function AlbumMappingRow({ file, desk, tracks }: AlbumMappingRowProps) {
  const { t } = useTranslation("library");
  const track = albumTrackOf(file, tracks);
  const fileSeconds = secondsOf(file.duration_ms);

  return (
    <div className={cn(sharedMappingRow(), mappingRow())}>
      <span className={mappingName()}>
        <span className={cn(mappingFile(), mappingFileName())} title={file.original_name}>
          {file.original_name}
        </span>
        <span className={cn(sharedMappingLength(), mappingLength())}>{lengthLabel(fileSeconds)}</span>
      </span>
      <select
        className={mappingSelect()}
        value={track?.id ?? ""}
        disabled={desk.busy}
        aria-label={t("dropImport.album.songFor", { name: file.original_name })}
        onChange={(event) => desk.assignTrack(file, event.target.value === "" ? null : event.target.value)}
      >
        <option value="">{t("dropImport.album.leaveForLater")}</option>
        {tracks.map((option) => (
          <option key={option.id} value={option.id}>
            {t("dropImport.album.trackOption", {
              number: option.number,
              title: option.title,
              length: lengthLabel(option.durationSeconds),
            })}
          </option>
        ))}
      </select>
      <span>
        {track === null ? (
          <span className={chip({ tone: "neutral" })}>{t("dropImport.album.notOnAlbum")}</span>
        ) : fileSeconds !== null && withinSameLength(fileSeconds, track.durationSeconds) ? (
          <span className={chip({ tone: "ok" })}>
            {t("dropImport.song.seconds", { value: signedSeconds(fileSeconds - track.durationSeconds) })}
          </span>
        ) : (
          <span className={chip({ tone: "warn" })}>{t("dropImport.fit.differentLength")}</span>
        )}
      </span>
    </div>
  );
}
