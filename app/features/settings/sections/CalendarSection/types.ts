import type { FollowRelease } from "@hooks/api/queries/artist-follow/types";
import type { Show } from "@hooks/api/queries/concerts/types";

export type CalendarView = "month" | "list";

export type KindSwitch = "on" | "off";

export type ShowsAvailability = "ready" | "missing" | "pending";

export interface MonthRef {
  year: number;
  month: number;
}

export interface EntryFocus {
  kind: "release" | "show";
  id: string;
}

export interface OpenDay {
  iso: string;
  focus: EntryFocus | null;
}

export interface GridDay {
  iso: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  releases: FollowRelease[];
  shows: Show[];
}

export interface DayGroup {
  iso: string;
  releases: FollowRelease[];
  shows: Show[];
}

export interface MonthGridInput {
  ref: MonthRef;
  firstDay: number;
  releases: readonly FollowRelease[];
  shows: readonly Show[];
  today: string | null;
}

export type GridKey = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown" | "PageUp" | "PageDown" | "Home" | "End";
