import { cva } from "class-variance-authority";

export const overview = cva("flex flex-col gap-8 transition-opacity", {
  variants: {
    stale: { true: "opacity-60", false: "" },
  },
  defaultVariants: { stale: false },
});

export const overviewLead = cva("flex flex-col gap-6");

export const leadSection = cva("flex min-w-0 flex-col gap-3");

export const leadHeader = cva("flex items-baseline justify-between gap-4");

export const leadTitle = cva("text-fg text-lg font-semibold");

export const seeAll = cva("text-fg/60 hover:text-fg shrink-0 text-sm font-medium transition-colors");

export const topCard = cva(
  "border-fg/10 bg-fg/[0.03] from-primary-500/20 via-accent-500/8 grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3.5 rounded-2xl border bg-linear-to-r to-transparent p-3.5 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:gap-5 sm:px-5 sm:py-4"
);

export const topCover = cva("relative size-[4.5rem] shrink-0 overflow-hidden shadow-lg sm:size-28", {
  variants: {
    round: { true: "rounded-full", false: "rounded-lg" },
  },
  defaultVariants: { round: false },
});

export const topText = cva("flex min-w-0 flex-col gap-1.5");

export const topEyebrow = cva("text-10 tracking-label flex flex-wrap items-center gap-2 font-bold uppercase");

export const topExact = cva(
  "border-fg/20 text-fg/60 rounded-full border px-2 py-0.5 font-semibold tracking-normal normal-case"
);

export const topName = cva("text-fg line-clamp-2 text-xl leading-tight font-bold sm:text-3xl");

export const topMeta = cva("text-fg/60 flex flex-wrap items-center gap-2 text-sm");

export const topActions = cva("col-span-full flex flex-wrap items-center gap-2 sm:col-span-1 sm:justify-end");

export const topPill = cva("rounded-full px-4 font-semibold");

export const topSkeleton = cva("bg-fg/10 animate-pulse", {
  variants: {
    shape: {
      cover: "absolute inset-0",
      eyebrow: "h-3 w-32 rounded",
      name: "h-8 w-48 max-w-full rounded",
      meta: "h-3 w-24 rounded",
      pill: "h-9 w-28 rounded-full",
      heading: "h-6 w-24 rounded",
    },
  },
});
