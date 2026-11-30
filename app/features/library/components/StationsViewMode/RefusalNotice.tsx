"use client";

import { Notice } from "@components/ui/Notice";
import { useTranslation } from "react-i18next";

import type { RefusalNoticeProps } from "./types";

export function RefusalNotice({ reason }: RefusalNoticeProps) {
  const { t } = useTranslation("library");

  return (
    <Notice variant="danger" title={t(`stations.refusal.${reason}.title`)}>
      {t(`stations.refusal.${reason}.text`)}
    </Notice>
  );
}
