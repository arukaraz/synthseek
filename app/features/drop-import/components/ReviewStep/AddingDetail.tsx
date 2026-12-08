"use client";

import { useTranslation } from "react-i18next";

import { centered } from "@features/unidentified-files/styles";
import { Spinner } from "@components/ui/Spinner";

import { centeredNote } from "./styles";

export function AddingDetail() {
  const { t } = useTranslation("library");

  return (
    <>
      <div className={centered()}>
        <Spinner size="md" />
      </div>
      <p className={centeredNote()}>{t("dropImport.detail.adding")}</p>
    </>
  );
}
