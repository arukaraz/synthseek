"use client";

import { useTranslation } from "react-i18next";

import { attentionDot } from "../styles";
import type { AttentionDotProps } from "./types";

export function AttentionDot({ placement }: AttentionDotProps) {
  const { t } = useTranslation("settings");

  return <span role="img" aria-label={t("shell.tabs.attention")} className={attentionDot({ placement })} />;
}
