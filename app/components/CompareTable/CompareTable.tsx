"use client";

import { useTranslation } from "react-i18next";

import { compareHeadCell, compareTable } from "./styles";
import type { CompareTableProps } from "./types";

export function CompareTable({ caption, leftHeading, rightHeading, children }: CompareTableProps) {
  const { t } = useTranslation("components");

  return (
    <table className={compareTable()}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th className={compareHeadCell({ className: "w-20" })}>
            <span className="sr-only">{t("compareTable.field")}</span>
          </th>
          {rightHeading === null ? (
            <th colSpan={3} className={compareHeadCell()}>
              {leftHeading}
            </th>
          ) : (
            <>
              <th className={compareHeadCell()}>{leftHeading}</th>
              <th className={compareHeadCell({ className: "w-5" })}>
                <span className="sr-only">{t("compareTable.verdict")}</span>
              </th>
              <th className={compareHeadCell()}>{rightHeading}</th>
            </>
          )}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}
