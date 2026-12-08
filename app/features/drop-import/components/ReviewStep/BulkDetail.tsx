"use client";

import { useTranslation } from "react-i18next";

import { groupInfo, groupTitle } from "@features/unidentified-files/styles";

import { detailsHint, fileList, fileMeta, fileName, fileRow } from "../../styles";
import type { DeskProps } from "./types";

export function BulkDetail({ desk }: DeskProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <div className={groupInfo()}>
        <span className={groupTitle()}>{t("dropImport.bulk.title", { count: desk.checked.length })}</span>
        <span className={fileMeta()}>{t("dropImport.bulk.body")}</span>
      </div>
      <ul className={fileList()}>
        {desk.checked.map((file) => (
          <li key={file.id} className={fileRow()}>
            <span className={fileName()}>{file.original_name}</span>
          </li>
        ))}
      </ul>
      {desk.trusted ? <p className={detailsHint()}>{t("dropImport.bulk.afterKeeping")}</p> : null}
    </>
  );
}
