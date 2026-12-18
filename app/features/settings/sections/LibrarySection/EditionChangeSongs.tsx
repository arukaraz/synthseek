"use client";

import { useTranslation } from "react-i18next";

import { pill } from "../../styles";
import { editionExtraNote, editionSong, editionSongList, editionSongNumber, editionSongTitle } from "./styles";
import type { EditionChangeSongsProps } from "./types";

export function EditionChangeSongs({ change }: EditionChangeSongsProps) {
  const { t } = useTranslation("settings");
  const anyExtra = change.moves.some((move) => move.toExternalId === null);

  return (
    <>
      <ol className={editionSongList()} aria-label={t("editionChanges.songsMoved", { name: change.to.name })}>
        {change.moves.map((move, index) => (
          <li key={move.trackId} className={editionSong()}>
            <span className={editionSongNumber()}>{index + 1}</span>
            <span className={editionSongTitle()}>{move.title}</span>
            {move.toExternalId === null ? (
              <span className={pill({ tone: "muted" })}>{t("editionChanges.extra")}</span>
            ) : null}
          </li>
        ))}
      </ol>
      {anyExtra ? <p className={editionExtraNote()}>{t("editionChanges.extraNote")}</p> : null}
    </>
  );
}
