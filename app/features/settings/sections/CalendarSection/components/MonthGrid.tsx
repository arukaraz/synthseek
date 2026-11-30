"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { BottomSheet, BottomSheetHeader, bottomSheetBody } from "@components/ui/BottomSheet";
import { PHONE_QUERY } from "@hooks/ui/constants";
import { useMediaQuery } from "@hooks/ui/useMediaQuery";

import { COMPACT_GRID_MAX_WIDTH } from "../constants";
import { buildMonthGrid, dayTitle, monthAnnouncement, weekdayLabel } from "../helpers";
import { useGridFocus } from "../hooks/useGridFocus";
import { gridHeaderCell, gridHeaderRow, gridRoot, gridWeek, srOnly, calendarStack } from "../styles";
import type { EntryFocus, OpenDay } from "../types";
import { DayCell } from "./DayCell";
import { DayPanel } from "./DayPanel";
import type { MonthGridProps } from "./types";

export function MonthGrid({ month, firstDay, releases, shows, hasCity, today, width, onMonthChange }: MonthGridProps) {
  const { t } = useTranslation("follows");
  const phone = useMediaQuery(PHONE_QUERY);
  const [open, setOpen] = useState<OpenDay | null>(null);
  const compact = width > 0 && width < COMPACT_GRID_MAX_WIDTH;
  const headerWidth = compact ? "short" : "long";
  const grid = useMemo(
    () => buildMonthGrid({ ref: month, firstDay, releases, shows, today }),
    [month, firstDay, releases, shows, today]
  );
  const { containerRef, activeIso, onKeyDown, setFocusIso } = useGridFocus({
    ref: month,
    firstDay,
    today,
    grid,
    onMonthChange,
  });
  const days = grid.flat();
  const selectedDay = days.find((day) => day.iso === activeIso);
  const releaseTotal = days.reduce((sum, day) => sum + day.releases.length, 0);
  const showTotal = days.reduce((sum, day) => sum + day.shows.length, 0);

  const handleOpen = (iso: string, focus: EntryFocus | null) => {
    setFocusIso(iso);
    if (!compact) setOpen({ iso, focus });
  };

  const sheetDay = open === null ? undefined : days.find((day) => day.iso === open.iso);

  return (
    <div className={calendarStack()}>
      <div ref={containerRef} role="grid" aria-label={t("releases.gridLabel")} className={gridRoot()}>
        <div role="row" className={gridHeaderRow()}>
          {(grid[0] ?? []).map((day) => (
            <div key={day.iso} role="columnheader" className={gridHeaderCell()}>
              {weekdayLabel(day.iso, headerWidth)}
            </div>
          ))}
        </div>
        {grid.map((week) => (
          <div key={week[0]?.iso} role="row" className={gridWeek()}>
            {week.map((day) => (
              <DayCell
                key={day.iso}
                day={day}
                active={day.iso === activeIso}
                selected={compact && day.iso === activeIso}
                compact={compact}
                popover={!compact && !phone}
                hasCity={hasCity}
                today={today}
                open={open}
                onKeyDown={onKeyDown}
                onFocusDay={setFocusIso}
                onOpen={handleOpen}
                onClose={() => setOpen(null)}
              />
            ))}
          </div>
        ))}
      </div>
      <div className={srOnly()} role="status" aria-live="polite">
        {monthAnnouncement(month, releaseTotal, showTotal)}
      </div>
      {compact && selectedDay ? (
        <section aria-label={dayTitle(selectedDay.iso, selectedDay.releases.length, selectedDay.shows.length)}>
          <DayPanel
            iso={selectedDay.iso}
            focus={null}
            releases={selectedDay.releases}
            shows={selectedDay.shows}
            hasCity={hasCity}
            today={today}
            heading="hint"
          />
        </section>
      ) : null}
      {phone && !compact ? (
        <BottomSheet
          open={open !== null}
          onOpenChange={(next) => (next ? undefined : setOpen(null))}
          size="compact"
          showClose={false}
        >
          {open !== null && sheetDay ? (
            <>
              <BottomSheetHeader title={dayTitle(open.iso, sheetDay.releases.length, sheetDay.shows.length)} />
              <div className={bottomSheetBody()}>
                <DayPanel
                  iso={open.iso}
                  focus={open.focus}
                  releases={sheetDay.releases}
                  shows={sheetDay.shows}
                  hasCity={hasCity}
                  today={today}
                  heading="none"
                />
              </div>
            </>
          ) : null}
        </BottomSheet>
      ) : null}
    </div>
  );
}
