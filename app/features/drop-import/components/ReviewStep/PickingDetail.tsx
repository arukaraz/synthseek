"use client";

import { useTranslation } from "react-i18next";

import { FileHead } from "./FileHead";
import { PickOrFill } from "./PickOrFill";
import type { FileDeskProps } from "./types";

export function PickingDetail({ file, desk }: FileDeskProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <FileHead file={file} />
      <PickOrFill file={file} desk={desk} hint={t("dropImport.find.pickSong")} closable />
    </>
  );
}
