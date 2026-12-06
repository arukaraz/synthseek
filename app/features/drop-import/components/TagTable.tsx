"use client";

import { useTranslation } from "react-i18next";

import { CompareFactRow, compareMuted, CompareTable } from "@components/CompareTable";
import { formatTrackDuration } from "@utils/formatters";

import type { TagTableProps } from "../types";

export function TagTable({ file, caption }: TagTableProps) {
  const { t } = useTranslation("library");
  const fields = [
    { key: "title", label: t("dropImport.details.title"), value: file.tag_title },
    { key: "artist", label: t("dropImport.details.artist"), value: file.tag_artist },
    { key: "album", label: t("dropImport.details.album"), value: file.tag_album },
    {
      key: "length",
      label: t("dropImport.details.length"),
      value: file.duration_ms === null ? null : formatTrackDuration(file.duration_ms),
    },
  ];

  return (
    <CompareTable caption={caption} leftHeading={t("dropImport.details.itsTags")} rightHeading={null}>
      {fields.map((field) => (
        <CompareFactRow
          key={field.key}
          label={field.label}
          value={field.value ?? <span className={compareMuted()}>{t("dropImport.details.missing")}</span>}
        />
      ))}
    </CompareTable>
  );
}
