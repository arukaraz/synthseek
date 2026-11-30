"use client";

import { useTranslation } from "react-i18next";

import { dayTitle } from "../helpers";
import { dayPanel, dayPanelTitle, hintText } from "../styles";
import { ReleaseCards } from "./ReleaseCards";
import { ShowCards } from "./ShowCards";
import type { DayPanelProps } from "./types";

export function DayPanel({ iso, focus, releases, shows, hasCity, today, heading = "title" }: DayPanelProps) {
  const { t } = useTranslation("follows");
  const shownReleases =
    focus === null
      ? releases
      : releases.filter((release) => focus.kind === "release" && release.releaseId === focus.id);
  const shownShows = focus === null ? shows : shows.filter((show) => focus.kind === "show" && show.id === focus.id);
  const title = dayTitle(iso, releases.length, shows.length);

  return (
    <div className={dayPanel()}>
      {heading === "title" ? <h3 className={dayPanelTitle()}>{title}</h3> : null}
      {heading === "hint" ? <h3 className={hintText()}>{title}</h3> : null}
      {shownReleases.length + shownShows.length === 0 ? <p className={hintText()}>{t("releases.noneOnDay")}</p> : null}
      {shownReleases.length > 0 ? <ReleaseCards releases={shownReleases} today={today} /> : null}
      {shownShows.length > 0 ? <ShowCards shows={shownShows} hasCity={hasCity} /> : null}
    </div>
  );
}
