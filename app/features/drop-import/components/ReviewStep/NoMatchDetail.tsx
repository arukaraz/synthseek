"use client";

import { useTranslation } from "react-i18next";

import { detailsHint } from "../../styles";
import { FileHead } from "./FileHead";
import { PickOrFill } from "./PickOrFill";
import type { FileDeskProps } from "./types";

export function NoMatchDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <FileHead file={file} />
      <p className={detailsHint()}>{t(file.tag_title ? "dropImport.nomatch.looked" : "dropImport.nomatch.noTags")}</p>
      <PickOrFill file={file} desk={desk} hint={t("dropImport.find.pickSong")} closable={false} />
    </>
  );
}
