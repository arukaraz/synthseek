import type { KeyboardEvent, ReactNode } from "react";

import type { SearchComboboxPickSource } from "@components/ui/SearchCombobox";
import type { FollowedArtist, FollowFilter, FollowRelease, FollowSort } from "@hooks/api/queries/artist-follow/types";
import type { Show, ShowsLocation } from "@hooks/api/queries/concerts/types";
import type { Selection } from "@hooks/ui/useSelection";

import type { CalendarView, DayGroup, EntryFocus, GridDay, MonthRef, OpenDay, ShowsAvailability } from "../types";

export interface ReleaseCardsProps {
  releases: readonly FollowRelease[];
  today: string | null;
}

export interface ShowCardsProps {
  shows: readonly Show[];
  hasCity: boolean;
}

export interface DayPanelProps extends ReleaseCardsProps, ShowCardsProps {
  iso: string;
  focus: EntryFocus | null;
  heading?: "title" | "hint" | "none";
}

export interface CalendarToolbarProps {
  month: MonthRef;
  view: CalendarView;
  filters: ReactNode;
  onMonthChange: (month: MonthRef) => void;
  onToday: () => void;
  onViewChange: (view: CalendarView) => void;
}

export interface FilterChipProps {
  label: string;
  tone: "release" | "show";
  on: boolean;
  count: number;
  hint: string;
  anchor?: string;
  children: ReactNode;
}

export type FilterChipFaceProps =
  | { label: string; state: "on"; tone: FilterChipProps["tone"]; count: number }
  | { label: string; state: "off" | "locked" };

export interface LockedFilterChipProps {
  label: string;
  hint: string;
}

export interface KindSwitchRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export interface ReleasesMenuProps {
  shown: boolean;
  onShownChange: (shown: boolean) => void;
}

export interface ShowsMenuProps extends ReleasesMenuProps {
  location: ShowsLocation | undefined;
  locationFailed: boolean;
}

export interface CityPickerProps {
  onPick: (cityId: string, source: SearchComboboxPickSource) => void;
}

export interface CalendarFiltersProps {
  releasesShown: boolean;
  showsShown: boolean;
  releaseCount: number;
  showCount: number;
  showsAvailability: ShowsAvailability;
  location: ShowsLocation | undefined;
  locationFailed: boolean;
  onReleasesShown: (shown: boolean) => void;
  onShowsShown: (shown: boolean) => void;
}

export interface CalendarMonthProps {
  empty: ReactNode | null;
}

export interface LastCheckedProps {
  lastCheckedAt: Date | null;
  showsSource: string | null;
}

export interface MonthGridProps {
  month: MonthRef;
  firstDay: number;
  releases: readonly FollowRelease[];
  shows: readonly Show[];
  hasCity: boolean;
  today: string | null;
  width: number;
  onMonthChange: (month: MonthRef) => void;
}

export interface DayCellProps {
  day: GridDay;
  active: boolean;
  selected: boolean;
  compact: boolean;
  popover: boolean;
  hasCity: boolean;
  today: string | null;
  open: OpenDay | null;
  onKeyDown: (event: KeyboardEvent<HTMLElement>, iso: string) => void;
  onFocusDay: (iso: string) => void;
  onOpen: (iso: string, focus: EntryFocus | null) => void;
  onClose: () => void;
}

export interface ReleaseChipProps {
  release: FollowRelease;
  onOpen: (iso: string, focus: EntryFocus | null) => void;
  iso: string;
}

export interface ShowChipProps {
  show: Show;
  hasCity: boolean;
  onOpen: (iso: string, focus: EntryFocus | null) => void;
  iso: string;
}

export interface ReleaseAgendaProps {
  groups: readonly DayGroup[];
  hasCity: boolean;
  today: string | null;
  month: MonthRef;
  width: number;
}

export interface ShowAgendaRowProps {
  show: Show;
  hasCity: boolean;
  layout: "wide" | "medium" | "narrow";
}
export interface FollowingTableProps {
  items: FollowedArtist[];
  selection: Selection<{ id: string }>;
}

export interface FollowingToolbarProps {
  search: string;
  sort: FollowSort;
  filter: FollowFilter;
  matching: number;
  total: number;
  withAutoRequest: number;
  onSearch: (next: string) => void;
  onSort: (next: FollowSort) => void;
  onFilter: (next: FollowFilter) => void;
  onFollowMostPlayed: () => void;
}

export interface CalendarEmptyProps {
  onFollowMostPlayed: () => void;
}
