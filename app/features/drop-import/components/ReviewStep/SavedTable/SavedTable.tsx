"use client";

import { useTranslation } from "react-i18next";

import { CompareRow, compareMuted, CompareTable, DiffText, wordDiff } from "@components/CompareTable";

import { sectionHeader } from "../../../styles";
import { SAVED_ROW_LABEL_KEYS } from "../constants";
import type { SavedTableProps } from "../types";
import { changedRows, savedRows } from "./helpers";

export function SavedTable({ file, match }: SavedTableProps) {
  const { t } = useTranslation("library");
  const rows = savedRows(file, match, {
    inFile: t("dropImport.cover.file"),
    fromCatalog: t("dropImport.cover.catalog"),
  });

  return (
    <>
      <div className={sectionHeader()}>{t("dropImport.saved.heading", { count: changedRows(rows) })}</div>
      <CompareTable
        caption={file.original_name}
        leftHeading={t("dropImport.saved.inFile")}
        rightHeading={t("dropImport.saved.willBeSaved")}
      >
        {rows.map((row) => {
          const label = t(SAVED_ROW_LABEL_KEYS[row.key]);
          if (row.inFile === row.saved) {
            return <CompareRow key={row.key} label={label} requested={row.inFile} found={row.saved} differs={false} />;
          }
          if (row.inFile === "") {
            return (
              <CompareRow
                key={row.key}
                label={label}
                requested={<span className={compareMuted()}>{t("dropImport.saved.notInTags")}</span>}
                found={row.saved}
                differs
              />
            );
          }
          const diff = wordDiff(row.inFile, row.saved);
          return (
            <CompareRow
              key={row.key}
              label={label}
              requested={<DiffText tokens={diff.requested} side="requested" />}
              found={<DiffText tokens={diff.found} side="found" />}
              differs
            />
          );
        })}
      </CompareTable>
    </>
  );
}
