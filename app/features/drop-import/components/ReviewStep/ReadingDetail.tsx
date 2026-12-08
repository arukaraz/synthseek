"use client";

import { useTranslation } from "react-i18next";

import { Spinner } from "@components/ui/Spinner";

import { detailsHint } from "../../styles";
import { FileHead } from "./FileHead";
import { readingLine } from "./styles";
import type { FileHeadProps } from "./types";

export function ReadingDetail({ file }: FileHeadProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <FileHead file={file} />
      <div className={readingLine()}>
        <Spinner size="sm" />
        <span className={detailsHint()}>{t("dropImport.detail.readingFile")}</span>
      </div>
    </>
  );
}
