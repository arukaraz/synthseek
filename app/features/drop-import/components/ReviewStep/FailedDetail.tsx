"use client";

import { CircleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Notice } from "@components/ui/Notice";

import { FileHead } from "./FileHead";
import type { FileHeadProps } from "./types";

export function FailedDetail({ file }: FileHeadProps) {
  const { t } = useTranslation("library");

  return (
    <>
      <FileHead file={file} />
      <Notice variant="danger" icon={CircleAlert} title={t("dropImport.result.failed")}>
        {t("dropImport.failed.body")}
      </Notice>
    </>
  );
}
