"use client";

import { CircleCheck } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";

import { sectionHeader } from "../../styles";
import { FileHead } from "./FileHead";
import { MatchedSong } from "./MatchedSong";
import type { FileHeadProps } from "./types";

export function AddedDetail({ file }: FileHeadProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <FileHead file={file} />
      <Notice variant="success" icon={CircleCheck} title={t("dropImport.added.title")}>
        {file.own_tags === null ? null : <Trans t={t} i18nKey="dropImport.added.own" components={{ b: <b /> }} />}
      </Notice>
      {file.match === null || file.own_tags !== null ? null : (
        <>
          <div className={sectionHeader()}>{t("dropImport.itIs")}</div>
          <MatchedSong match={file.match} />
        </>
      )}
    </>
  );
}
