"use client";

import { useTranslation } from "react-i18next";

import { CompareRow, compareMuted, CompareTable, DiffText, wordDiff } from "@components/CompareTable";

import type { ConflictTableProps } from "../types";

export function ConflictTable({ conflict, caption }: ConflictTableProps) {
  const { t } = useTranslation("library");
  const fields = [
    {
      key: "artist",
      label: t("dropImport.details.artist"),
      matched: conflict.matched.artist,
      observed: conflict.observed.artist,
    },
    {
      key: "title",
      label: t("dropImport.details.title"),
      matched: conflict.matched.title,
      observed: conflict.observed.title,
    },
  ];

  return (
    <CompareTable
      caption={caption}
      leftHeading={t("dropImport.details.weFound")}
      rightHeading={t(conflict.kind === "audio" ? "dropImport.details.itsSound" : "dropImport.details.itsTags")}
    >
      {fields.map((field) => {
        if (field.observed === null) {
          return (
            <CompareRow
              key={field.key}
              label={field.label}
              requested={field.matched}
              found={<span className={compareMuted()}>{t("dropImport.details.unknown")}</span>}
              differs
            />
          );
        }
        const diff = wordDiff(field.matched, field.observed);
        return (
          <CompareRow
            key={field.key}
            label={field.label}
            requested={<DiffText tokens={diff.requested} side="requested" />}
            found={<DiffText tokens={diff.found} side="found" />}
            differs={diff.differs}
          />
        );
      })}
    </CompareTable>
  );
}
