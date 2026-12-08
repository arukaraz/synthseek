"use client";

import { CircleCheck } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";

import { sectionHeader } from "../../styles";
import { FileHead } from "./FileHead";
import { MatchedSong } from "./MatchedSong";
import type { FileHeadProps } from "./types";

export function HaveDetail({ file }: FileHeadProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <FileHead file={file} />
      <Notice variant="info" icon={CircleCheck} title={t("dropImport.result.have")}>
        {t("dropImport.have.body")}
      </Notice>
      {file.match === null ? null : (
        <>
          <div className={sectionHeader()}>{t("dropImport.itIs")}</div>
          <MatchedSong match={file.match} />
        </>
      )}
    </>
  );
}
