"use client";

import { CompareRow, compareMuted, CompareTable, DiffText, wordDiff } from "@components/CompareTable";
import { useTranslation } from "react-i18next";

import { FACT_LABEL_KEYS } from "./constants";
import { factRows } from "./helpers";
import type { FactTableProps } from "./types";

export function FactTable({ caption, now, after }: FactTableProps) {
  const { t } = useTranslation("library");
  const rows = factRows(now, after, {
    inFile: t("dropImport.cover.file"),
    fromCatalog: t("dropImport.cover.catalog"),
  });
  const empty = <span className={compareMuted()}>{t("localTrack.link.empty")}</span>;

  return (
    <CompareTable caption={caption} leftHeading={t("localTrack.link.now")} rightHeading={t("localTrack.link.after")}>
      {rows.map((row) => {
        const label = t(FACT_LABEL_KEYS[row.key]);
        if (row.now === row.after) {
          return <CompareRow key={row.key} label={label} requested={row.now} found={row.after} differs={false} />;
        }
        if (row.now === "" || row.after === "") {
          return (
            <CompareRow
              key={row.key}
              label={label}
              requested={row.now === "" ? empty : row.now}
              found={row.after === "" ? empty : row.after}
              differs
            />
          );
        }
        if (row.key === "cover") {
          return (
            <CompareRow
              key={row.key}
              label={label}
              requested={<DiffText tokens={[{ text: row.now, changed: true }]} side="requested" />}
              found={<DiffText tokens={[{ text: row.after, changed: true }]} side="found" />}
              differs
            />
          );
        }
        const diff = wordDiff(row.now, row.after);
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
  );
}
