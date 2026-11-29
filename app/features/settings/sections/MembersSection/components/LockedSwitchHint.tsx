"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@components/ui/Tooltip";

import { lockedSwitchHint } from "../styles";
import type { LockedSwitchHintProps } from "../types";

export function LockedSwitchHint({ locked, hint, children }: LockedSwitchHintProps) {
  if (!locked) return children;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={lockedSwitchHint()}>{children}</span>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
