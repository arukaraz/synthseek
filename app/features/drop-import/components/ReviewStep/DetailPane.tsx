"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

import { IconButton } from "@components/ui/IconButton";

import { tabEmpty } from "../../styles";
import { AddingDetail } from "./AddingDetail";
import { AlbumDetail } from "./AlbumDetail";
import { BulkDetail } from "./BulkDetail";
import { MULTI_KEY } from "./constants";
import { FileDetail } from "./FileDetail";
import { MultiDetail } from "./MultiDetail";
import { backLabel, backRow, paneDetail, stack } from "./styles";
import type { DetailPaneProps } from "./types";

export function DetailPane({ desk, hiddenOnPhone }: DetailPaneProps) {
  const { t } = useTranslation("library");
  const selection = desk.selection;
  const album = desk.model.albums.find((candidate) => candidate.key === selection) ?? null;
  const entry = selection === null ? null : (desk.model.byId.get(selection) ?? null);

  const body =
    desk.phase === "adding" ? (
      <AddingDetail />
    ) : desk.checked.length > 1 ? (
      <BulkDetail desk={desk} />
    ) : selection === MULTI_KEY ? (
      <MultiDetail desk={desk} />
    ) : album !== null ? (
      <AlbumDetail key={album.key} album={album} desk={desk} />
    ) : entry !== null ? (
      <FileDetail key={entry.key} entry={entry} desk={desk} />
    ) : null;

  return (
    <div className={paneDetail({ hiddenOnPhone })}>
      {body === null ? (
        <p className={tabEmpty()}>
          {t(desk.phase === "reading" ? "dropImport.detail.reading" : "dropImport.detail.pick")}
        </p>
      ) : (
        <div className={stack()}>
          <div className={backRow()}>
            <IconButton
              icon={ArrowLeft}
              size="md"
              aria-label={t("dropImport.detail.back")}
              onClick={desk.closeDetail}
            />
            <span className={backLabel()}>{t("dropImport.detail.back")}</span>
          </div>
          {body}
        </div>
      )}
    </div>
  );
}
