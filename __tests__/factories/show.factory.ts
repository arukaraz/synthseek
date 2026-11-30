import type { Show, ShowCity } from "@hooks/api/queries/concerts/types";

export const createShow = (overrides: Partial<Show> = {}): Show => ({
  id: "show-1",
  artistName: "Daft Punk",
  artistImage: null,
  date: "2026-11-18",
  time: "20:00",
  status: "scheduled",
  venue: "Arena Monterrey",
  city: "Monterrey",
  countryCode: "MX",
  url: "https://tickets.example/show-1",
  distanceKm: 12,
  near: true,
  inCity: false,
  isNew: false,
  ...overrides,
});

export const createShowCity = (overrides: Partial<ShowCity> = {}): ShowCity => ({
  id: "3995465",
  name: "Monterrey",
  region: "Nuevo León",
  countryCode: "MX",
  latitude: 25.67,
  longitude: -100.31,
  ...overrides,
});
