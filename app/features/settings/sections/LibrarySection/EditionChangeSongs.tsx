"use client";

import { useTranslation } from "react-i18next";

import { formatRelativeTime } from "@utils/formatters";

import { editionExtraMark, editionSongList, editionSongs } from "./styles";
import type { EditionChangeSongsProps } from "./types";

export function EditionChangeSongs({ change, showWhen }: EditionChangeSongsProps) {
  const { t } = useTranslation("settings");

  return (
    <div className={editionSongs()}>
      {showWhen ? <span>{formatRelativeTime(change.at)}</span> : null}
      <ul className={editionSongList()} aria-label={t("editionChanges.songsMoved", { name: change.to.name })}>
        {change.moves.map((move) => (
          <li key={move.trackId}>
            {move.title}
            {move.toExternalId === null ? (
              <span className={editionExtraMark()}> {t("editionChanges.extra")}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
