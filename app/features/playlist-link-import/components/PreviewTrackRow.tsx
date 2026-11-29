"use client";

import { artworkImage } from "@utils/artworkProxy";
import Image from "next/image";
import { useState } from "react";

import { trackLength } from "../helpers";
import { trackByline, trackLengthText, trackNumber, trackRow, trackText, trackThumb, trackTitle } from "../styles";
import type { PreviewTrackRowProps } from "../types";

export function PreviewTrackRow({ position, track }: PreviewTrackRowProps) {
  const [broken, setBroken] = useState(false);

  return (
    <li className={trackRow()}>
      <span className={trackNumber()} aria-hidden="true">
        {position}
      </span>
      <span className={trackThumb()} aria-hidden="true">
        {track.image !== null && !broken ? (
          <Image
            {...artworkImage(track.image)}
            alt=""
            fill
            sizes="36px"
            className="object-cover"
            onError={() => setBroken(true)}
          />
        ) : null}
      </span>
      <span className={trackText()}>
        <span className={trackTitle()} title={track.title}>
          {track.title}
        </span>
        <span className={trackByline()}>{track.byline}</span>
      </span>
      <span className={trackLengthText()}>{trackLength(track.durationMs)}</span>
    </li>
  );
}
