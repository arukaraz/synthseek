"use client";

import { Spinner } from "@components/ui/Spinner";
import { useTranslation } from "react-i18next";

import { SKELETON_ROWS } from "../constants";
import { readingBlock, readingLine, readingRow } from "../styles";

export function PreviewReading() {
  const { t } = useTranslation("library");

  return (
    <div className={readingBlock()}>
      <p className={readingLine()}>
        <Spinner size="sm" decorative />
        {t("librarySource.linkImport.reading")}
      </p>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className={readingRow()} aria-hidden="true" />
      ))}
    </div>
  );
}
