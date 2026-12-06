"use client";

import { useTranslation } from "react-i18next";

import { CompareTable } from "@components/CompareTable";

import { comparisonOf, evidenceSentence } from "../helpers";
import { evidenceText } from "../styles";
import type { ReviewCompareTableProps } from "../types";
import { ReviewCompareRows } from "./ReviewCompareRows";

export function ReviewCompareTable({ item }: ReviewCompareTableProps) {
  const { t } = useTranslation("requests");

  const comparison = comparisonOf(item);
  if (comparison === null) return <p className={evidenceText()}>{evidenceSentence(item, t)}</p>;

  return (
    <CompareTable
      caption={evidenceSentence(item, t)}
      leftHeading={t("review.compare.requested")}
      rightHeading={t("review.compare.found")}
    >
      <ReviewCompareRows comparison={comparison} track={item.track} />
    </CompareTable>
  );
}
