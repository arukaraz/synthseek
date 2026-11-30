import type { AppRouter } from "@api/__generated__/types";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";

type ConcertOutputs = inferRouterOutputs<AppRouter>["concerts"];
type ConcertInputs = inferRouterInputs<AppRouter>["concerts"];

export type ShowsCalendar = ConcertOutputs["calendar"];
export type ShowsCalendarInput = ConcertInputs["calendar"];
export type Show = ShowsCalendar["shows"][number];
export type ArtistShows = ConcertOutputs["forArtist"];
export type ShowsLocation = ConcertOutputs["location"];
export type ShowCity = NonNullable<ShowsLocation["city"]>;
