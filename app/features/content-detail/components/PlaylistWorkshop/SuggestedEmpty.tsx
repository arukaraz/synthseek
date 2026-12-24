"use client";

import { useTranslation } from "react-i18next";

import { emptyNote } from "./styles";
import type { SuggestedEmptyProps } from "./types";

export function SuggestedEmpty({ message = "workshop.suggestedEmpty" }: SuggestedEmptyProps) {
  const { t } = useTranslation("contentDetail");

  return <p className={emptyNote()}>{t(message)}</p>;
}
