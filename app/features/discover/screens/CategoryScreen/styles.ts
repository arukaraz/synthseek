import { cva } from "class-variance-authority";

export const genrePage = cva("flex h-full flex-col");

export const genreHeader = cva("border-fg/10 shrink-0 border-b p-4 sm:p-6");

export const genreBack = cva("text-fg/60 hover:text-fg mb-3 flex items-center gap-2 text-sm transition-colors");

export const genreIdentity = cva("flex items-center gap-4 sm:gap-6");

export const genreCover = cva("relative size-24 shrink-0 overflow-hidden rounded-xl shadow-lg sm:size-40");

export const genreKicker = cva("text-fg/60 text-xs font-semibold tracking-wider uppercase");

export const genreName = cva("text-fg text-3xl font-bold sm:text-5xl");

export const genreBody = cva("player-clearance flex-1 overflow-auto p-4 sm:p-6");

export const genreSections = cva("flex flex-col gap-8 transition-opacity", {
  variants: {
    stale: { true: "opacity-60", false: "" },
  },
  defaultVariants: { stale: false },
});

export const genreToolbar = cva("flex flex-wrap items-center justify-between gap-3");

export const genreSwitchLabel = cva("text-fg/80 flex cursor-pointer items-center gap-2 text-sm");

export const genreHidden = cva("text-fg/60 text-sm");

export const songsSection = cva("flex flex-col gap-3");

export const songsHeader = cva("flex items-baseline justify-between gap-4");

export const songsTitle = cva("text-fg text-lg font-semibold");

export const songsToggle = cva("text-fg/60 hover:text-fg shrink-0 text-sm font-medium transition-colors");
