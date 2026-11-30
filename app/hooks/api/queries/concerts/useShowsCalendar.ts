import { keepPreviousData } from "@tanstack/react-query";

import { trpc } from "@utils/trpc";

import type { ShowsCalendarInput } from "./types";

export function useShowsCalendar(input: ShowsCalendarInput) {
  return trpc.concerts.calendar.useQuery(input, { placeholderData: keepPreviousData });
}
