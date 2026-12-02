"use client";

import { useTranslation } from "react-i18next";

import { cn } from "@utils/cn";
import type { FilterTabsProps } from "./types";

export function FilterTabs({ tabs, activeFilter, onFilterChange }: FilterTabsProps) {
  const { t } = useTranslation("search");

  return (
    <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto px-2" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={activeFilter === tab.value}
          data-cy={`filter-tab-${tab.value}`}
          onClick={() => onFilterChange(tab.value)}
          className={cn(
            "shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-all",
            activeFilter === tab.value ? "bg-fg text-surface" : "bg-fg/5 text-fg/70 hover:bg-fg/10 hover:text-fg"
          )}
        >
          {t(tab.labelKey)}
        </button>
      ))}
    </div>
  );
}
