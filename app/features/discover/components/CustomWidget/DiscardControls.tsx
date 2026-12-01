"use client";

import { Ellipsis, ListX, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@components/ui/DropdownMenu";
import { IconButton } from "@components/ui/IconButton";

import { discardAside } from "./styles";
import type { DiscardControlsProps } from "./types";

export function DiscardControls({ name, shown, discarded, busy, onDiscard, onReset }: DiscardControlsProps) {
  const { t } = useTranslation("discover");
  const discardAll = t("customWidget.discard.all");

  return (
    <div className={discardAside()}>
      {shown && (
        <IconButton
          icon={ListX}
          variant="ghost"
          size="lg"
          aria-label={discardAll}
          title={discardAll}
          aria-busy={busy}
          disabled={busy || shown.length === 0}
          onClick={() => onDiscard(shown)}
        />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton icon={Ellipsis} variant="ghost" size="lg" aria-label={t("customWidget.discard.menu", { name })} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem disabled={busy || discarded === 0} onSelect={onReset}>
            <RotateCcw />
            {t("customWidget.discard.reset", { count: discarded })}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
