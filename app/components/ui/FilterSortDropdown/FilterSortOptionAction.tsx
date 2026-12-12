"use client";

import { DropdownMenuItem } from "@components/ui/DropdownMenu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@components/ui/Tooltip";

import { filterSortActionItem } from "./styles";
import type { FilterSortOptionActionProps } from "./types";

export function FilterSortOptionAction<F extends string>({ action, value }: FilterSortOptionActionProps<F>) {
  const Icon = action.icon;
  const active = action.activeValue === value;
  const label = action.label(value, active);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <DropdownMenuItem
          aria-label={label}
          className={filterSortActionItem({ active })}
          onSelect={(event) => {
            event.preventDefault();
            if (!active) action.onSelect(value);
          }}
        >
          <Icon />
        </DropdownMenuItem>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
