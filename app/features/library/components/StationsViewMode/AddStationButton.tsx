"use client";

import { primaryGradientButton } from "@theme/utilities/styles";
import { cn } from "@utils/cn";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { addStationIconTrigger, addStationTrigger } from "./styles";
import type { AddStationButtonProps } from "./types";

export function AddStationButton({ appearance = "button", label: custom, onClick }: AddStationButtonProps) {
  const { t } = useTranslation("library");
  const label = custom ?? t("stations.add.button");

  if (appearance === "icon") {
    return (
      <button type="button" className={addStationIconTrigger()} title={label} aria-label={label} onClick={onClick}>
        <Plus className="size-5" aria-hidden />
      </button>
    );
  }

  return (
    <motion.button
      type="button"
      className={cn(primaryGradientButton({ size: "sm", glow: "primary", hover: "lighten" }), addStationTrigger())}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
    >
      <Plus className="size-3.5" aria-hidden />
      {label}
    </motion.button>
  );
}
