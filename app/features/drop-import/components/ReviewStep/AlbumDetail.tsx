"use client";

import { Ban, CircleCheck, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  groupInfo,
  mappingTable as sharedMappingTable,
  panelPath,
  resultLine,
  resultList,
} from "@features/unidentified-files/styles";
import { Button } from "@components/ui/Button";
import { Notice } from "@components/ui/Notice";
import { Spinner } from "@components/ui/Spinner";
import { useDropImportAlbumGroup } from "@hooks/api";
import { cn } from "@utils/cn";
import { formatTrackDuration } from "@utils/formatters";

import { doneTitle, sectionHeader } from "../../styles";
import { AlbumEditionRow } from "./AlbumEditionRow";
import { AlbumMappingRow } from "./AlbumMappingRow";
import { CoverThumb } from "./CoverThumb";
import { albumFolderOf, catalogCover, lengthHint } from "./helpers";
import { actions, albumCover, albumHead, finderBusy, mappingTable, noticeAction } from "./styles";
import type { AlbumDetailProps } from "./types";

export function AlbumDetail({ album, desk }: AlbumDetailProps) {
  const { t } = useTranslation("library");
  const group = useDropImportAlbumGroup(desk.batch.id, album.id, true);
  const data = group.data;
  const summary = data?.album ?? null;
  const total = data?.tracks.length ?? null;
  const fits = album.members.length;
  const folder = albumFolderOf(album);

  const head = (
    <div className={albumHead()}>
      <CoverThumb cover={catalogCover(summary?.image ?? album.cover)} className={albumCover()} />
      <div className={groupInfo()}>
        <span className={doneTitle()}>{summary?.name ?? album.title}</span>
        <span className={resultLine()}>
          <span>{summary?.artist ?? album.artist}</span>
          {summary === null || summary.year === null ? null : <span>{summary.year}</span>}
          {total === null ? null : <span>{t("dropImport.album.songs", { count: total })}</span>}
        </span>
        {total === null ? null : (
          <span className={resultLine()}>
            <span>
              {t(fits === total ? "dropImport.album.haveFileComplete" : "dropImport.album.haveFile", { fits, total })}
            </span>
          </span>
        )}
      </div>
    </div>
  );

  if (album.state === "added") {
    return (
      <>
        {head}
        <Notice variant="success" icon={CircleCheck} title={t("dropImport.added.title")} />
      </>
    );
  }

  if (data === undefined) {
    return (
      <>
        {head}
        {group.isError ? (
          <Notice variant="danger" title={t("dropImport.album.loadError")} />
        ) : (
          <div className={finderBusy()}>
            <Spinner size="sm" />
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {head}
      {data.editions.length > 1 ? (
        <>
          <div className={sectionHeader()}>{t("dropImport.album.whichVersion")}</div>
          <div className={resultList()}>
            {data.editions.map((edition) => (
              <AlbumEditionRow
                key={edition.id}
                edition={edition}
                picked={edition.id === data.album.id}
                disabled={desk.busy}
                onPick={() => {
                  if (edition.id !== data.album.id) desk.setEdition(album.id, edition.id);
                }}
              />
            ))}
          </div>
        </>
      ) : null}

      {album.misfits.map((file) => (
        <Notice key={file.id} variant="warning" icon={TriangleAlert} title={file.original_name}>
          <span>
            {file.duration_ms === null
              ? t("dropImport.album.misfitPlain")
              : t("dropImport.album.misfit", { length: formatTrackDuration(file.duration_ms) })}
          </span>
          <div className={noticeAction()}>
            <Button variant="secondary" size="sm" disabled={desk.busy} onClick={() => desk.leaveAlbum(file)}>
              {t("dropImport.album.ownSong")}
            </Button>
          </div>
        </Notice>
      ))}

      {album.doubts.map((file) => (
        <Notice key={file.id} variant="warning" icon={TriangleAlert} title={file.original_name}>
          <span>{lengthHint(file, t)}</span>
          <div className={noticeAction()}>
            <Button variant="secondary" size="sm" disabled={desk.busy} onClick={() => desk.reveal(file.id)}>
              {t("dropImport.album.checkVersion")}
            </Button>
          </div>
        </Notice>
      ))}

      <div className={sectionHeader()}>{t("dropImport.album.yourFiles")}</div>
      <div className={cn(sharedMappingTable(), mappingTable())}>
        {[...album.members, ...album.doubts, ...album.misfits].map((file) => (
          <AlbumMappingRow key={file.id} file={file} desk={desk} tracks={data.tracks} />
        ))}
      </div>

      <div className={actions()}>
        <Button variant="ghost" size="sm" disabled={desk.busy} onClick={() => desk.dissolveAlbum(album.id)}>
          <Ban aria-hidden />
          {t("dropImport.album.notAnAlbum")}
        </Button>
      </div>
      {folder === null ? null : <p className={panelPath()}>{t("dropImport.goesTo", { path: folder })}</p>}
    </>
  );
}
