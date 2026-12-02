import { cva } from "class-variance-authority";

export const trackList = cva("flex flex-col", {
  variants: {
    columns: { one: "", two: "lg:grid lg:grid-cols-2 lg:gap-x-6" },
  },
  defaultVariants: { columns: "one" },
});

export const trackRow = cva(
  "hover:bg-fg/5 grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 py-1.5 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto_auto]",
  {
    variants: {
      previewing: { true: "bg-fg/5", false: "" },
    },
    defaultVariants: { previewing: false },
  }
);

export const trackCover = cva("relative size-10 shrink-0 overflow-hidden rounded-md");

export const trackCoverPreview = cva("absolute inset-0 flex items-center justify-center");

export const trackText = cva("flex min-w-0 flex-col");

export const trackTitle = cva("text-fg truncate text-sm font-medium");

export const trackSub = cva("text-fg/60 truncate text-xs");

export const trackDuration = cva("text-fg/50 hidden text-xs tabular-nums sm:block");

export const trackAction = cva("flex items-center justify-end gap-2");

export const tile = cva(
  "group focus-visible:ring-primary-500 flex min-w-0 flex-col gap-2 rounded-lg p-1 text-left outline-none focus-visible:ring-2",
  {
    variants: {
      wide: { true: "w-full", false: "w-36 shrink-0 sm:w-44" },
    },
    defaultVariants: { wide: false },
  }
);

export const tileCover = cva(
  "bg-fg/5 relative aspect-square w-full overflow-hidden transition-transform group-hover:scale-[1.02]",
  {
    variants: {
      round: { true: "rounded-full", false: "rounded-lg" },
    },
    defaultVariants: { round: false },
  }
);

export const tileName = cva("text-fg line-clamp-2 text-sm font-medium");

export const tileLine = cva("text-fg/60 truncate text-xs");

export const shelf = cva("flex flex-col gap-3");

export const shelfHeader = cva("flex items-baseline justify-between gap-4");

export const shelfTitle = cva("text-fg text-lg font-semibold");

export const shelfSeeAll = cva("text-fg/60 hover:text-fg shrink-0 text-sm font-medium transition-colors");

export const shelfRow = cva("flex gap-3 pb-1");

export const grid = cva("grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6");

export const skeletonBlock = cva("bg-fg/10 animate-pulse", {
  variants: {
    shape: {
      line: "h-3 rounded",
      title: "h-4 rounded",
      heading: "h-6 w-32 rounded",
      cover: "absolute inset-0",
      action: "h-8 w-20 rounded-full",
      duration: "hidden h-3 w-8 rounded sm:block",
    },
    width: {
      wide: "w-2/3",
      narrow: "w-1/3",
      auto: "",
    },
  },
  defaultVariants: { shape: "line", width: "auto" },
});

export const skeletonRow = cva("flex gap-3 overflow-hidden pb-1");

export const stateBadge = cva(
  "bg-surface/80 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap backdrop-blur-sm"
);
