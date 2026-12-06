"use client";

import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

import { disclosureIcon, disclosureToggle } from "./styles";
import type { DisclosureToggleProps } from "./types";

export function DisclosureToggle({ expanded, onToggle, name, controls }: DisclosureToggleProps) {
  const { t } = useTranslation("components");

  return (
    <button
      type="button"
      className={disclosureToggle()}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-label={t(expanded ? "disclosure.hide" : "disclosure.show", { name })}
      onClick={onToggle}
    >
      <ChevronDown className={disclosureIcon({ expanded })} aria-hidden />
    </button>
  );
}
