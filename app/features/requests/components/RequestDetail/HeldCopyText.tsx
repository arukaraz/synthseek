"use client";

import { useTranslation } from "react-i18next";

import { useDownloadSourceLabel } from "@hooks/ui/useDownloadSourceLabel";

import type { HeldCopyTextProps } from "./types";

export function HeldCopyText({ wanted, held }: HeldCopyTextProps) {
  const { t } = useTranslation("requests");
  const sourceLabel = useDownloadSourceLabel();
  const bitrate = held.bitrateKbps === null ? null : t("trackDetail.bitrate", { value: held.bitrateKbps });
  const found =
    held.format === null
      ? t("held.otherFormat")
      : [held.format.toUpperCase(), bitrate].filter((part) => part !== null).join(" ");

  return t("held.text", { source: sourceLabel(held.source), found, wanted: wanted.toUpperCase() });
}
