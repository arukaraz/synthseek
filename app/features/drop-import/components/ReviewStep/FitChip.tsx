"use client";

import { useTranslation } from "react-i18next";

import { chip } from "@features/unidentified-files/styles";

import { FIT_LABEL_KEYS } from "./constants";
import type { FitChipProps } from "./types";

export function FitChip({ fit }: FitChipProps) {
  const { t } = useTranslation("library");

  if (fit === null) return null;

  return <span className={chip({ tone: fit === "same" ? "ok" : "warn" })}>{t(FIT_LABEL_KEYS[fit])}</span>;
}
