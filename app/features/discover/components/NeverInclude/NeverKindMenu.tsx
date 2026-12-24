"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@components/ui/DropdownMenu";

import { NEVER_KIND_ICONS, NEVER_KINDS } from "./constants";
import { kindCheck, kindLabel, kindTrigger } from "./styles";
import type { NeverKindMenuProps } from "./types";

export function NeverKindMenu({ kind, onChange }: NeverKindMenuProps) {
  const { t } = useTranslation("widgets");
  const Current = NEVER_KIND_ICONS[kind];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" className={kindTrigger()} aria-label={t("neverInclude.kindLabel")}>
          <Current aria-hidden />
          <span className={kindLabel()}>{t(`neverInclude.kinds.${kind}`)}</span>
          <ChevronDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {NEVER_KINDS.map((entry) => {
          const Icon = NEVER_KIND_ICONS[entry];
          return (
            <DropdownMenuItem
              key={entry}
              role="menuitemradio"
              aria-checked={entry === kind}
              onSelect={() => onChange(entry)}
            >
              <Icon aria-hidden />
              <span className={kindLabel()}>{t(`neverInclude.kinds.${entry}`)}</span>
              {entry === kind ? <Check className={kindCheck()} aria-hidden /> : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
