import { cva } from "class-variance-authority";

export const pickerPanel = cva("border-fg/10 bg-surface/40 flex flex-col gap-2 rounded-lg border p-2.5");

export const pickerSearchInput = cva(
  "bg-surface/40 border-fg/15 focus:border-primary-400 text-fg h-8 w-full rounded-lg border px-2.5 text-xs outline-none"
);

export const pickerStatus = cva("text-fg/60 text-sm");

export const pickerResultList = cva("flex max-h-56 flex-col gap-1 overflow-y-auto");

export const pickerResultRow = cva("hover:bg-fg/5 flex items-center gap-2.5 rounded-lg px-2 py-1.5");

export const pickerThumb = cva("size-9 shrink-0 rounded object-cover");

export const pickerThumbFallback = cva("bg-fg/10 size-9 shrink-0 rounded");

export const trackInfo = cva("flex min-w-0 flex-1 flex-col");

export const trackTitle = cva("text-fg truncate text-sm");

export const trackArtist = cva("text-fg/50 truncate text-xs");

export const trackMeta = cva("text-fg/40 hidden shrink-0 text-11 tabular-nums sm:block");
