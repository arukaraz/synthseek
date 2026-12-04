"use client";

import { useTranslation } from "react-i18next";

import { FILE_STATUS_KEYS, FILE_STATUS_TONES } from "../constants";
import { fileTitle } from "../helpers";
import { fileError, fileInfo, fileMeta, fileName, fileRow, statusChip } from "../styles";
import type { FileStatusRowProps } from "../types";

export function FileStatusRow({ file }: FileStatusRowProps) {
  const { t } = useTranslation("library");

  return (
    <li className={fileRow()} data-status={file.status}>
      <div className={fileInfo()}>
        <span className={fileName()} title={file.original_name}>
          {fileTitle(file)}
        </span>
        {file.error ? (
          <span className={fileError()}>{file.error}</span>
        ) : file.tag_artist ? (
          <span className={fileMeta()}>{file.tag_artist}</span>
        ) : null}
      </div>
      <span className={statusChip({ tone: FILE_STATUS_TONES[file.status] })}>{t(FILE_STATUS_KEYS[file.status])}</span>
    </li>
  );
}
