"use client";

import { House } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { LIBRARY_VIEWS, VIEW_CONFIG } from "../../constants";
import { marksDefault, viewCountFor } from "../../helpers";
import { useLibraryViewCounts } from "../../hooks/useLibraryViewCounts";
import { revealSelectedTab } from "./helpers";
import { shelfPillsScroll, shelfTab, shelfTabCount, shelfTabDefaultMark, shelfTabs } from "./styles";
import type { ShelfViewPillsProps } from "./types";

export function ShelfViewPills({ view, defaultView, onViewChange }: ShelfViewPillsProps) {
  const { t } = useTranslation("library");
  const counts = useLibraryViewCounts();
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    revealSelectedTab(scrollerRef.current);
  }, [view, counts]);

  return (
    <div ref={scrollerRef} className={shelfPillsScroll()}>
      <div className={shelfTabs()} role="tablist" aria-label={t("page.tabs.label")}>
        {LIBRARY_VIEWS.map((value) => {
          const count = viewCountFor(value, counts);
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={view === value}
              className={shelfTab({ active: view === value })}
              onClick={() => onViewChange(value)}
            >
              {t(VIEW_CONFIG[value].labelKey)}
              {marksDefault(value, defaultView) ? (
                <>
                  <House className={shelfTabDefaultMark()} aria-hidden="true" />
                  <span className="sr-only">
                    {t("page.defaultView.current", { view: t(VIEW_CONFIG[value].labelKey) })}
                  </span>
                </>
              ) : null}
              {count === undefined ? null : <span className={shelfTabCount()}>{count.toLocaleString()}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
