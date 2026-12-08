"use client";

import { useTranslation } from "react-i18next";

import { pickerThumb, trackArtist, trackInfo, trackTitle } from "@components/CatalogTrackPicker/styles";
import { useDropImportAlbumGroup } from "@hooks/api";

import { statusChip } from "../../styles";
import { RESULT_LABEL_KEYS } from "./constants";
import { CoverThumb } from "./CoverThumb";
import { catalogCover } from "./helpers";
import { RowShell } from "./RowShell";
import { checkSlot } from "./styles";
import type { AlbumRowProps } from "./types";

export function AlbumRow({ entry, desk, selected, onStep }: AlbumRowProps) {
  const { t } = useTranslation("library");
  const { album } = entry;
  const group = useDropImportAlbumGroup(desk.batch.id, album.id, true);
  const total = group.data?.tracks.length ?? null;
  const count = album.members.length;

  return (
    <RowShell
      rowKey={entry.key}
      selected={selected}
      dimmed={false}
      onSelect={() => desk.select(entry.selectKey)}
      onStep={onStep}
    >
      <span className={checkSlot()} />
      <CoverThumb cover={catalogCover(album.cover)} className={pickerThumb()} />
      <span className={trackInfo()}>
        <span className={trackTitle()}>{album.title}</span>
        <span className={trackArtist()}>
          {total === null
            ? t("dropImport.album.rowPlain", { artist: album.artist, count })
            : t("dropImport.album.row", { artist: album.artist, fits: count, total })}
        </span>
      </span>
      {album.state === "added" ? (
        <span className={statusChip({ tone: "success" })}>{t(RESULT_LABEL_KEYS.added)}</span>
      ) : (
        <span className={statusChip({ tone: "active" })}>
          {t(
            desk.phase === "adding"
              ? "dropImport.row.adding"
              : count === total
                ? "dropImport.album.complete"
                : "dropImport.album.chip"
          )}
        </span>
      )}
    </RowShell>
  );
}
