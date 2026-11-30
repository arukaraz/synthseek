"use client";

import { LiveLine } from "./LiveLine";
import { liveDetailsOf } from "./helpers";
import { stageAlbum, stageArtist } from "./styles";
import type { StageLinesProps } from "./types";

export function StageLines({ view }: StageLinesProps) {
  if (view.live === null) {
    return (
      <>
        <p className={stageArtist()}>{view.track.artist}</p>
        <p className={stageAlbum()}>{view.track.album}</p>
      </>
    );
  }

  const details = liveDetailsOf(view);
  return (
    <>
      <p className={stageArtist()}>
        <LiveLine live={view.live} text={view.track.artist} />
      </p>
      {details === null ? null : <p className={stageAlbum()}>{details}</p>}
    </>
  );
}
