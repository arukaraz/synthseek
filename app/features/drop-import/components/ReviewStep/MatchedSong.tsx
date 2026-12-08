"use client";

import { SongLine } from "./SongLine";
import { songList } from "./styles";
import type { MatchedSongProps } from "./types";

export function MatchedSong({ match, chips }: MatchedSongProps) {
  return (
    <ul className={songList()}>
      <SongLine
        trackId={match.externalId}
        title={match.title}
        artist={match.artist}
        album={match.album}
        image={match.coverUrl}
        durationSeconds={Math.round(match.durationMs / 1000)}
        hasPreview
        fileSeconds={null}
        chips={chips}
      />
    </ul>
  );
}
