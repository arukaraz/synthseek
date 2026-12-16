"use client";

import { useTranslation } from "react-i18next";

import { chip } from "@features/unidentified-files/styles";

import { fileName, fileRow, fileSong } from "./styles";
import type { EditionFileRowProps } from "./types";

export function EditionFileRow({ file }: EditionFileRowProps) {
  const { t } = useTranslation("library");

  return (
    <div className={fileRow()}>
      <span className={fileName()} title={file.fileName}>
        {file.fileName}
      </span>
      <span className={fileSong()}>{file.placedAs ?? t("editionDialog.staysWithAlbum")}</span>
      <span className={chip({ tone: file.placedAs === null ? "neutral" : "ok" })}>
        {file.placedAs === null ? t("editionDialog.extra") : t("editionDialog.sameSong")}
      </span>
    </div>
  );
}
