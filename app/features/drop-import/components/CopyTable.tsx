"use client";

import { useTranslation } from "react-i18next";

import { CompareFactRow, CompareRow, CompareTable } from "@components/CompareTable";

import { qualityText } from "../helpers";
import type { CopyTableProps } from "../types";

export function CopyTable({ collision, caption }: CopyTableProps) {
  const { t } = useTranslation("library");
  const unknown = t("dropImport.collision.unknownQuality");
  const existing = qualityText(collision.existing, unknown);
  const candidate = qualityText(collision.candidate, unknown);

  return (
    <CompareTable
      caption={caption}
      leftHeading={t("dropImport.details.inLibrary")}
      rightHeading={t("dropImport.details.thisFile")}
    >
      <CompareRow
        label={t("dropImport.details.quality")}
        requested={existing}
        found={candidate}
        differs={existing !== candidate}
      />
      <CompareFactRow label={t("dropImport.details.album")} value={collision.album} />
    </CompareTable>
  );
}
