"use client";

import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import { noticeBox, noticeIcon, noticeLink, noticeText } from "../styles";
import type { PlacedNoticeProps } from "../types";

export function PlacedNotice({ placed, onOpen }: PlacedNoticeProps) {
  const { t } = useTranslation("library");
  const line = placed.created
    ? t("dropImport.playlist.created", { name: placed.name, count: placed.count })
    : t("dropImport.playlist.added", { name: placed.name, count: placed.count });

  return (
    <div role="status" className={noticeBox({ tone: "success" })}>
      <Check className={noticeIcon({ tone: "success" })} aria-hidden="true" />
      <span className={noticeText()}>{line}</span>
      <button type="button" className={noticeLink()} onClick={onOpen}>
        {t("dropImport.playlist.open")}
      </button>
    </div>
  );
}
