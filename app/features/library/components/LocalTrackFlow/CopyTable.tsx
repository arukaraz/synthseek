"use client";

import { CompareRow, CompareTable } from "@components/CompareTable";
import { useTranslation } from "react-i18next";

import { COPY_LABEL_KEYS } from "./constants";
import { copyRows } from "./helpers";
import type { CopyTableProps } from "./types";

export function CopyTable({ caption, have, mine }: CopyTableProps) {
  const { t } = useTranslation("library");
  const rows = copyRows(have, mine, {
    lossless: t("localTrack.join.lossless"),
    noFile: t("localTrack.join.noFile"),
    kbps: (kbps) => t("localTrack.join.bitrate", { kbps }),
  });

  return (
    <CompareTable
      caption={caption}
      leftHeading={t("localTrack.join.have")}
      rightHeading={t("dropImport.copy.thisFile")}
    >
      {rows.map((row) => (
        <CompareRow
          key={row.key}
          label={t(COPY_LABEL_KEYS[row.key])}
          requested={row.have}
          found={row.mine}
          differs={row.have !== row.mine}
        />
      ))}
    </CompareTable>
  );
}
