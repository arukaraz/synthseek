"use client";

import { CircleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import { playlistLibraryTarget } from "@features/content-detail";
import { useContentRequestFlow } from "@features/search/components/ContentRequestFlow";
import { ModalActionBar } from "@components/ui/ModalActionBar";

import {
  doneDot,
  doneHeading,
  doneLine,
  doneRow,
  doneRows,
  doneTitle,
  footerNote,
  modalBody,
  noticeBody,
  noticeBox,
  noticeDetail,
  noticeIcon,
  noticeTitle,
} from "../styles";
import type { DoneRow, DoneStepProps } from "../types";

export function DoneStep({ report, counts, onClose }: DoneStepProps) {
  const { t } = useTranslation("library");
  const { openForTarget } = useContentRequestFlow();
  const [only] = report.collections;
  const playlist = report.collections.length === 1 && only.type === "playlist" ? only : null;
  const total = counts.downloads + counts.held;

  const openPlaylist = () => {
    if (playlist === null) return;
    onClose();
    openForTarget(playlistLibraryTarget({ id: playlist.id, name: playlist.name, cover: null }));
  };

  if (report.imported === 0) {
    return (
      <>
        <div className={modalBody()}>
          <div role="alert" className={noticeBox()}>
            <CircleAlert className={noticeIcon()} aria-hidden="true" />
            <div className={noticeBody()}>
              <span className={noticeTitle()}>{t("jspfImport.done.failedTitle")}</span>
              <span className={noticeDetail()}>{t("jspfImport.done.failedBody")}</span>
            </div>
          </div>
        </div>
        <ModalActionBar save={{ label: t("jspfImport.done.done"), onClick: onClose }} />
      </>
    );
  }

  const rows: DoneRow[] = [
    { tone: "download", count: counts.downloads, text: t("jspfImport.done.downloading", { count: counts.downloads }) },
    { tone: "held", count: counts.held, text: t("jspfImport.done.held", { count: counts.held }) },
    { tone: "missing", count: counts.notFound, text: t("jspfImport.done.leftOut", { count: counts.notFound }) },
    { tone: "failed", count: report.failed, text: t("jspfImport.done.notImported", { count: report.failed }) },
  ];

  return (
    <>
      <div className={modalBody()}>
        <div className={doneHeading()}>
          <span className={doneTitle()}>
            {only && report.collections.length === 1
              ? t("jspfImport.done.titleOne", { name: only.name })
              : t("jspfImport.done.titleMany", { count: report.collections.length })}
          </span>
          <span className={doneLine()}>
            {counts.downloads > 0
              ? t("jspfImport.done.lineDownloading", { count: total, downloads: counts.downloads })
              : t("jspfImport.done.lineReady", { count: total })}
          </span>
        </div>
        <ul className={doneRows()}>
          {rows
            .filter((row) => row.count > 0)
            .map((row) => (
              <li key={row.tone} className={doneRow()}>
                <span className={doneDot({ tone: row.tone })} aria-hidden="true" />
                {row.text}
              </li>
            ))}
        </ul>
      </div>
      <ModalActionBar
        start={
          counts.downloads > 0 ? <span className={footerNote()}>{t("jspfImport.done.noteDownloads")}</span> : undefined
        }
        cancel={playlist ? { label: t("jspfImport.done.done"), onClick: onClose } : undefined}
        save={
          playlist
            ? { label: t("jspfImport.done.openPlaylist"), onClick: openPlaylist }
            : { label: t("jspfImport.done.done"), onClick: onClose }
        }
      />
    </>
  );
}
