"use client";

import { IconButton } from "@components/ui/IconButton";
import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { PurchaseLinksToggleProps } from "./types";

export function PurchaseLinksToggle({ noteId, explained, onToggle }: PurchaseLinksToggleProps) {
  const { t } = useTranslation("contentDetail");

  return (
    <IconButton
      icon={Info}
      variant="ghost"
      size="lg"
      animated={false}
      aria-label={t("purchase.whyOrder")}
      aria-expanded={explained}
      aria-controls={explained ? noteId : undefined}
      onClick={onToggle}
    />
  );
}
