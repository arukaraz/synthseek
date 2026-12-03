"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@components/ui/Button";
import { useFollowCalendar } from "@hooks/api/queries/artist-follow/useFollowCalendar";
import { useShowsCalendar } from "@hooks/api/queries/concerts/useShowsCalendar";
import { useShowsLocation } from "@hooks/api/queries/concerts/useShowsLocation";
import { useElementWidth } from "@hooks/ui/useElementWidth";
import { useLocalStorage } from "@hooks/ui/useLocalStorage";
import { useUrlParam } from "@hooks/ui/useUrlParam";

import {
  CALENDAR_RELEASES_STORAGE_KEY,
  CALENDAR_SHOWS_STORAGE_KEY,
  CALENDAR_VIEW_STORAGE_KEY,
  DEFAULT_CALENDAR_VIEW,
  DEFAULT_KIND_SWITCH,
  MONTH_PARAM,
} from "../constants";
import {
  currentMonthOf,
  firstWeekday,
  groupByDay,
  isCalendarView,
  isKindSwitch,
  monthBounds,
  monthKey,
  monthLabel,
  parseMonthParam,
} from "../helpers";
import { calendarStack, hintText, placeholderGrid, statusBox, toolbar } from "../styles";
import type { CalendarView, MonthRef } from "../types";
import { CalendarFilters } from "./CalendarFilters";
import { CalendarToolbar } from "./CalendarToolbar";
import { LastChecked } from "./LastChecked";
import { MonthGrid } from "./MonthGrid";
import { ReleaseAgenda } from "./ReleaseAgenda";
import { ShowsUnavailable } from "./ShowsUnavailable";
import type { CalendarMonthProps } from "./types";

export function CalendarMonth({ empty }: CalendarMonthProps) {
  const { t, i18n } = useTranslation("follows");
  const [rawMonth, setRawMonth] = useUrlParam(MONTH_PARAM);
  const [rawView, setView] = useLocalStorage(CALENDAR_VIEW_STORAGE_KEY, DEFAULT_CALENDAR_VIEW, isCalendarView);
  const [releasesSwitch, setReleasesSwitch] = useLocalStorage(
    CALENDAR_RELEASES_STORAGE_KEY,
    DEFAULT_KIND_SWITCH,
    isKindSwitch
  );
  const [showsSwitch, setShowsSwitch] = useLocalStorage(CALENDAR_SHOWS_STORAGE_KEY, DEFAULT_KIND_SWITCH, isKindSwitch);
  const [measure, width] = useElementWidth<HTMLDivElement>();
  const [fallbackToday] = useState(() => new Date());

  const view: CalendarView = isCalendarView(rawView) ? rawView : DEFAULT_CALENDAR_VIEW;
  const firstDay = useMemo(() => firstWeekday(i18n.language), [i18n.language]);

  const month: MonthRef = parseMonthParam(rawMonth) ?? currentMonthOf(fallbackToday);
  const bounds = monthBounds(month);
  const calendar = useFollowCalendar(bounds);
  const showsCalendar = useShowsCalendar(bounds);
  const location = useShowsLocation();

  const releasesShown = releasesSwitch === "on";
  const showsShown = showsSwitch === "on";
  const releasesReady = calendar.data !== undefined && !calendar.isError;
  const showsSource = showsCalendar.data?.source ?? null;
  const hasCity = (location.data?.city ?? null) !== null;
  const today = calendar.data?.today ?? null;
  const releases = useMemo(
    () => (releasesShown && releasesReady ? (calendar.data?.items ?? []) : []),
    [calendar.data, releasesShown, releasesReady]
  );
  const shows = useMemo(() => (showsShown ? (showsCalendar.data?.shows ?? []) : []), [showsCalendar.data, showsShown]);
  const groups = useMemo(() => groupByDay(releases, shows), [releases, shows]);
  const drawn = releasesReady || (calendar.isError && shows.length > 0);

  const changeMonth = (next: MonthRef) => setRawMonth(monthKey(next));
  const goToday = () => setRawMonth(null);

  const filters = (
    <CalendarFilters
      releasesShown={releasesShown}
      showsShown={showsShown}
      releaseCount={releases.length}
      showCount={shows.length}
      showsAvailability={showsCalendar.data === undefined ? "pending" : showsSource === null ? "missing" : "ready"}
      location={location.data}
      locationFailed={location.isError}
      onReleasesShown={(shown) => setReleasesSwitch(shown ? "on" : "off")}
      onShowsShown={(shown) => setShowsSwitch(shown ? "on" : "off")}
    />
  );

  if (empty !== null) {
    return (
      <div ref={measure} className={calendarStack()}>
        <div className={toolbar()}>{filters}</div>
        {empty}
      </div>
    );
  }

  return (
    <div ref={measure} className={calendarStack()}>
      <CalendarToolbar
        month={month}
        view={view}
        filters={filters}
        onMonthChange={changeMonth}
        onToday={goToday}
        onViewChange={setView}
      />
      {showsCalendar.isError ? (
        <p className={hintText()} role="alert">
          {t("shows.loadError")}
        </p>
      ) : null}
      {calendar.isError ? (
        <div className={statusBox()} role="alert">
          <p className={hintText()}>{t("releases.loadError")}</p>
          <Button variant="secondary" size="sm" onClick={() => void calendar.refetch()}>
            {t("releases.retry")}
          </Button>
        </div>
      ) : null}
      {!drawn ? (
        calendar.isError ? null : (
          <div className={placeholderGrid()} role="status" aria-label={t("releases.loading")} />
        )
      ) : view === "month" ? (
        <MonthGrid
          month={month}
          firstDay={firstDay}
          releases={releases}
          shows={shows}
          hasCity={hasCity}
          today={today}
          width={width}
          onMonthChange={changeMonth}
        />
      ) : groups.length === 0 ? (
        <p className={hintText()}>
          {showsSource === null
            ? t("releases.emptyMonth", { month: monthLabel(month) })
            : t("shows.emptyMonth", { month: monthLabel(month) })}
        </p>
      ) : (
        <ReleaseAgenda groups={groups} hasCity={hasCity} today={today} month={month} width={width} />
      )}
      {showsCalendar.data !== undefined && showsSource === null ? <ShowsUnavailable /> : null}
      <LastChecked lastCheckedAt={calendar.data?.lastCheckedAt ?? null} showsSource={showsSource?.name ?? null} />
    </div>
  );
}
