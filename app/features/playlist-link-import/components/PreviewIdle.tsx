"use client";

import { ListMusic } from "lucide-react";
import { useTranslation } from "react-i18next";

import { idleBox, idleIcon } from "../styles";

export function PreviewIdle() {
  const { t } = useTranslation("library");

  return (
    <div className={idleBox()}>
      <ListMusic className={idleIcon()} aria-hidden="true" />
      {t("librarySource.linkImport.idle")}
    </div>
  );
}
