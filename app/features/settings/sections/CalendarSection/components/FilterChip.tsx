"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet, BottomSheetHeader, bottomSheetBody } from "@components/ui/BottomSheet";
import { Popover, PopoverContent, PopoverTrigger } from "@components/ui/Popover";
import { PHONE_QUERY } from "@hooks/ui/constants";
import { useMediaQuery } from "@hooks/ui/useMediaQuery";

import { filterChip, filterChipBar, filterChipCount, filterChipOff, filterMenu, filterMenuPopover } from "../styles";
import type { FilterChipProps } from "./types";

export function FilterChip({ label, tone, on, count, hint, anchor, children }: FilterChipProps) {
  const { t } = useTranslation("follows");
  const phone = useMediaQuery(PHONE_QUERY);
  const [open, setOpen] = useState(false);
  const name = `${label} ${on ? count : t("filters.off")}`;

  const face = (
    <>
      <span className={filterChipBar({ tone: on ? tone : "off" })} aria-hidden />
      {label}
      {on ? (
        <span className={filterChipCount()}>{count}</span>
      ) : (
        <span className={filterChipOff()}>{t("filters.off")}</span>
      )}
      <ChevronDown aria-hidden />
    </>
  );

  if (phone) {
    return (
      <>
        <button
          type="button"
          className={filterChip({ on })}
          title={hint}
          aria-label={name}
          aria-haspopup="dialog"
          aria-expanded={open}
          data-anchor-target={anchor}
          onClick={() => setOpen(true)}
        >
          {face}
        </button>
        <BottomSheet open={open} onOpenChange={setOpen} size="compact" showClose={false}>
          <BottomSheetHeader title={label} />
          <div className={bottomSheetBody()}>
            <div className={filterMenu()}>{children}</div>
          </div>
        </BottomSheet>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={filterChip({ on })} title={hint} aria-label={name} data-anchor-target={anchor}>
          {face}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className={filterMenuPopover()} aria-label={label}>
        <div className={filterMenu()}>{children}</div>
      </PopoverContent>
    </Popover>
  );
}
