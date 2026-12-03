"use client";

import { useTranslation } from "react-i18next";

import { useFollowPreferences } from "@hooks/api/queries/artist-follow/useFollowPreferences";
import { followTypesPhrase } from "@utils/follow-format";

import { RELEASE_TYPES_ANCHOR, SHOWS_ANCHOR } from "../constants";
import { showsScopeLabel } from "../helpers";
import { filterChips } from "../styles";
import { FilterChip } from "./FilterChip";
import { LockedFilterChip } from "./LockedFilterChip";
import { ReleasesMenu } from "./ReleasesMenu";
import { ShowsMenu } from "./ShowsMenu";
import type { CalendarFiltersProps } from "./types";

export function CalendarFilters({
  releasesShown,
  showsShown,
  releaseCount,
  showCount,
  showsAvailability,
  location,
  locationFailed,
  onReleasesShown,
  onShowsShown,
}: CalendarFiltersProps) {
  const { t } = useTranslation("follows");
  const preferences = useFollowPreferences();
  const types = preferences.data?.types;

  return (
    <div className={filterChips()}>
      <FilterChip
        label={t("filters.releases")}
        tone="release"
        on={releasesShown}
        count={releaseCount}
        hint={types ? followTypesPhrase(types) : t("releases.typesLabel")}
        anchor={RELEASE_TYPES_ANCHOR}
      >
        <ReleasesMenu shown={releasesShown} onShownChange={onReleasesShown} />
      </FilterChip>
      {showsAvailability === "missing" ? (
        <LockedFilterChip label={t("filters.shows")} hint={`${t("shows.notSetUp")} ${t("shows.notSetUpWho")}`} />
      ) : null}
      {showsAvailability === "ready" ? (
        <FilterChip
          label={t("filters.shows")}
          tone="show"
          on={showsShown}
          count={showCount}
          hint={showsScopeLabel(location)}
          anchor={SHOWS_ANCHOR}
        >
          <ShowsMenu
            shown={showsShown}
            onShownChange={onShowsShown}
            location={location}
            locationFailed={locationFailed}
          />
        </FilterChip>
      ) : null}
    </div>
  );
}
