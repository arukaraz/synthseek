"use client";

import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { SuggestedEmptyProps } from "./types";
import { WorkshopEmpty } from "./WorkshopEmpty";

export function SuggestedEmpty({ message = "workshop.suggestedEmpty" }: SuggestedEmptyProps) {
  const { t } = useTranslation("contentDetail");

  return <WorkshopEmpty icon={Sparkles} message={t(message)} />;
}
