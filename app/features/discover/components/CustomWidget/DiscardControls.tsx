"use client";

import { Ellipsis, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@components/ui/DropdownMenu";
import { IconButton } from "@components/ui/IconButton";

import { DiscardAllIcon } from "./constants";
import { discardAside } from "./styles";
import type { DiscardControlsProps } from "./types";

export function DiscardControls({ name, shown, discarded, busy, compact, onDiscard, onReset }: DiscardControlsProps) {
  const { t } = useTranslation("discover");
  const discardAll = t("customWidget.discard.all");
  const discardAllDisabled = busy || shown === null || shown.length === 0;

  return (
    <div className={discardAside()}>
      {shown && !compact && (
        <IconButton
          icon={DiscardAllIcon}
          variant="ghost"
          size="lg"
          aria-label={discardAll}
          title={discardAll}
          aria-busy={busy}
          disabled={discardAllDisabled}
          onClick={() => onDiscard(shown)}
        />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton icon={Ellipsis} variant="ghost" size="lg" aria-label={t("customWidget.discard.menu", { name })} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {shown && compact ? (
            <DropdownMenuItem disabled={discardAllDisabled} onSelect={() => onDiscard(shown)}>
              <DiscardAllIcon />
              {discardAll}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem disabled={busy || discarded === 0} onSelect={onReset}>
            <RotateCcw />
            {t("customWidget.discard.reset", { count: discarded })}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
