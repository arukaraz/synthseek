import { cva } from "class-variance-authority";

export const mixBody = cva("@container flex min-h-0 flex-1 flex-col");

export const mixGrid = cva("grid min-h-0 flex-1 auto-rows-fr grid-cols-2 gap-3 @3xl:grid-cols-4 @3xl:gap-4");

export const mixCard = cva(
  "group relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-fg/10 bg-surface/40 text-left transition-all",
  {
    variants: {
      state: {
        ready: "cursor-pointer hover:-translate-y-1 hover:border-mix-acc",
        empty: "pointer-events-none opacity-55",
      },
    },
    defaultVariants: { state: "ready" },
  }
);

export const mixPoster = cva("relative min-h-0 w-full flex-1 overflow-hidden");

export const mixPosterTint = cva("pointer-events-none absolute inset-0 bg-mix-acc opacity-55 mix-blend-color");

export const mixPosterShade = cva(
  "pointer-events-none absolute inset-0 bg-linear-to-t from-veil/75 via-transparent to-veil/10"
);

export const mixPosterTop = cva("absolute inset-x-3 top-3 flex min-w-0 items-center justify-between gap-2");

export const mixChip = cva(
  "text-overlay-fg flex size-7 shrink-0 items-center justify-center rounded-lg border border-hairline/20 bg-veil/45 backdrop-blur-sm"
);

export const mixFreshPill = cva(
  "text-overlay-fg/90 min-w-0 truncate rounded-full border border-hairline/20 bg-veil/50 px-2 py-0.5 font-mono text-10 uppercase tracking-wide backdrop-blur-sm"
);

export const mixInfo = cva("flex shrink-0 flex-col gap-1 bg-surface/60 p-3.5");

export const mixTag = cva("text-10 font-semibold uppercase tracking-wider text-mix-acc");

export const mixTitle = cva("text-fg truncate text-sm font-semibold sm:text-base");

export const mixBlurb = cva("text-fg/55 line-clamp-2 min-h-[2lh] text-xs leading-relaxed");

export const mixFoot = cva(
  "mt-2 flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-fg/10 pt-2.5"
);

export const mixCount = cva("text-fg/50 truncate font-mono text-11 whitespace-nowrap");

export const mixFootFresh = cva("text-fg/40 font-mono text-10 tracking-wide whitespace-nowrap uppercase");

export const mosaicGrid = cva("grid size-full", {
  variants: {
    layout: {
      one: "grid-cols-1 grid-rows-1",
      two: "grid-cols-2 grid-rows-1",
      three: "grid-cols-2 grid-rows-2",
      four: "grid-cols-2 grid-rows-2",
    },
  },
  defaultVariants: { layout: "four" },
});

export const mosaicTile = cva("relative size-full overflow-hidden", {
  variants: { lead: { true: "row-span-2", false: "" } },
  defaultVariants: { lead: false },
});

export const mosaicImage = cva("object-cover");

export const mosaicFallback = cva("size-full");

export const skeletonCard = cva("bg-fg/5 h-full animate-pulse rounded-2xl");
