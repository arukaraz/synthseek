"use client";

import { useTranslation } from "react-i18next";

import { artworkProxySrc } from "@utils/artworkProxy";

import { TRACK_STATUS_KEYS } from "../constants";
import { trackStatus } from "../helpers";
import { statusChip, trackArtist, trackInfo, trackRow, trackThumb, trackThumbFallback, trackTitle } from "../styles";
import type { TrackCoverageRowProps } from "../types";

export function TrackCoverageRow({ entry, selected, onToggle }: TrackCoverageRowProps) {
  const { t } = useTranslation("library");
  const { track, picked } = entry;
  const title = picked?.title ?? track.title;
  const artist = picked?.artist ?? track.artist;
  const pickedImage = picked ? (picked.album.images[0]?.url ?? picked.images[0]?.url ?? null) : null;
  const image = pickedImage ? artworkProxySrc(pickedImage) : track.image;
  const status = trackStatus(entry);

  return (
    <li className={trackRow()}>
      <input
        type="checkbox"
        className="accent-primary-500 size-4 shrink-0 cursor-pointer"
        checked={selected}
        onChange={onToggle}
        aria-label={t("jspfImport.track.selectAria", { title })}
      />
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" className={trackThumb()} />
      ) : (
        <div className={trackThumbFallback()} aria-hidden="true" />
      )}
      <div className={trackInfo()}>
        <span className={trackTitle()}>{title}</span>
        <span className={trackArtist()}>{artist}</span>
      </div>
      <span className={statusChip({ status })}>{t(TRACK_STATUS_KEYS[status])}</span>
    </li>
  );
}
