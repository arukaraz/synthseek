"use client";

import { BottomSheet, BottomSheetHeader, bottomSheetBody } from "@components/ui/BottomSheet";
import { ArrowDown, ArrowUp, Check, House } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LIBRARY_VIEWS, VIEW_CONFIG } from "../../constants";
import {
  sheetDefaultMark,
  sheetGroupHeading,
  sheetMenuCheck,
  sheetMenuItem,
  sheetNote,
  sheetOrderButton,
  sheetOrderRow,
  sheetOrderSegment,
  sheetSeparator,
  sheetViewIcon,
} from "./styles";
import type { ShelfSortSheetProps } from "./types";

export function ShelfSortSheet({ controller, open, onOpenChange, defaultView, onSetDefaultView }: ShelfSortSheetProps) {
  const { t } = useTranslation(["library", "components"]);
  const { config, sort, effectiveDirection } = controller;

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} size="compact" showClose={false}>
      <BottomSheetHeader title={t("page.toolbar.sort")} subtitle={t(config.labelKey)} />
      <div className={bottomSheetBody()}>
        <p className={sheetGroupHeading()}>{t("components:filterSort.sortLabel")}</p>
        {config.sortOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={sheetMenuItem({ selected: sort === option.value })}
            onClick={() => controller.setSort(option.value)}
            aria-pressed={sort === option.value}
          >
            <span className="min-w-0 flex-1">{t(option.labelKey)}</span>
            {sort === option.value ? <Check className={sheetMenuCheck()} /> : null}
          </button>
        ))}
        <div className={sheetSeparator()} />
        <p className={sheetGroupHeading()}>{t("components:filterSort.orderLabel")}</p>
        <div className={sheetOrderRow()}>
          <div className={sheetOrderSegment()}>
            <button
              type="button"
              className={sheetOrderButton({ active: effectiveDirection === "asc" })}
              onClick={() => controller.setDir("asc")}
              aria-pressed={effectiveDirection === "asc"}
            >
              <ArrowUp className="size-4" />
              {t("components:filterSort.ascending")}
            </button>
            <button
              type="button"
              className={sheetOrderButton({ active: effectiveDirection === "desc" })}
              onClick={() => controller.setDir("desc")}
              aria-pressed={effectiveDirection === "desc"}
            >
              <ArrowDown className="size-4" />
              {t("components:filterSort.descending")}
            </button>
          </div>
        </div>
        <div className={sheetSeparator()} />
        <p className={sheetGroupHeading()}>{t("page.defaultView.opensOn")}</p>
        {LIBRARY_VIEWS.map((view) => {
          const ViewIcon = VIEW_CONFIG[view].icon;
          const viewLabel = t(VIEW_CONFIG[view].labelKey);
          const active = view === defaultView;
          return (
            <button
              key={view}
              type="button"
              className={sheetMenuItem()}
              aria-pressed={active}
              aria-label={t(active ? "page.defaultView.current" : "page.defaultView.set", { view: viewLabel })}
              onClick={() => {
                onOpenChange(false);
                if (!active) onSetDefaultView(view);
              }}
            >
              <ViewIcon className={sheetViewIcon()} />
              <span className="min-w-0 flex-1">{viewLabel}</span>
              <span className={sheetDefaultMark({ active })}>
                <House />
              </span>
            </button>
          );
        })}
        <p className={sheetNote()}>{t("page.defaultView.scope")}</p>
      </div>
    </BottomSheet>
  );
}
