"use client";

import {
  pickerResultRow,
  pickerThumb,
  trackArtist,
  trackInfo,
  trackMeta,
  trackTitle,
} from "@components/CatalogTrackPicker/styles";
import { PreviewButton } from "@components/ui/PreviewButton";
import { CoverThumb } from "@features/drop-import/components/ReviewStep/CoverThumb";
import { catalogCover } from "@features/drop-import/components/ReviewStep/helpers";
import { songChipsBelow, songChipsBeside } from "@features/drop-import/components/ReviewStep/styles";
import { libraryTrackClip, useTrackPreview } from "@hooks/ui/trackPreview";
import { formatTrackDuration } from "@utils/formatters";

import { joinMeta } from "../LibraryCard/helpers";
import { OriginChip } from "../OriginChip";
import { songList } from "./styles";
import type { OwnSongRowProps } from "./types";

export function OwnSongRow({ item }: OwnSongRowProps) {
  const preview = useTrackPreview(libraryTrackClip(item.id, item.title, Math.round(item.duration_ms / 1000)));

  return (
    <ul className={songList()}>
      <li className={pickerResultRow()}>
        <PreviewButton
          title={item.title}
          subject="file"
          status={preview.status}
          clock={preview.clock}
          available={item.playable}
          onToggle={preview.toggle}
        />
        <CoverThumb cover={catalogCover(item.albumArt)} className={pickerThumb()} />
        <div className={trackInfo()}>
          <span className={trackTitle()}>{item.title}</span>
          <span className={trackArtist()}>{joinMeta([item.artist, item.albumName])}</span>
          <span className={songChipsBelow()}>
            <OriginChip source={item.source} />
          </span>
        </div>
        <span className={songChipsBeside()}>
          <OriginChip source={item.source} />
        </span>
        <span className={trackMeta()}>{formatTrackDuration(item.duration_ms)}</span>
      </li>
    </ul>
  );
}
