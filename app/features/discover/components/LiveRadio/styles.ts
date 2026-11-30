import { cva } from "class-variance-authority";

export const stationRail = cva(
  "grid w-max min-h-0 auto-cols-[min(clamp(9rem,calc(100cqh-3.25rem),16rem),100cqw)] grid-flow-col grid-rows-[minmax(0,1fr)_auto_auto] gap-x-3 gap-y-1 snap-x pb-1 [&>*]:snap-start"
);

export const stationTile = cva(
  "group/tile relative row-span-3 grid min-w-0 grid-rows-subgrid gap-y-1 rounded-xl text-left"
);

export const stationCover = cva(
  "bg-surface-sunken relative h-full min-h-0 w-full overflow-hidden rounded-lg transition-transform group-hover/tile:scale-[1.02]"
);

export const stationPlay = cva(
  "text-overlay-fg border-hairline/20 bg-veil/55 pointer-events-none absolute right-2 bottom-2 z-10 flex size-9 items-center justify-center rounded-full border opacity-0 backdrop-blur-sm transition group-hover/tile:opacity-100 group-has-[:focus-visible]/tile:opacity-100 a11y-mode:opacity-100 [@media(hover:none)]:opacity-100 [&_svg]:size-4 [&_svg]:fill-current"
);

export const stationOpen = cva(
  "focus-visible:ring-primary-400 min-w-0 rounded-sm text-left outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-2"
);

export const stationName = cva("text-fg block truncate text-13 font-semibold");

export const stationTags = cva("text-fg/60 min-h-4 truncate text-11");

export const stationMark = cva(
  "bg-surface/85 tracking-caps pointer-events-none absolute top-2 left-2 z-10 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-full px-1.5 text-10 leading-4 font-semibold backdrop-blur-sm",
  {
    variants: {
      tone: {
        live: "text-destructive-vivid",
        failed: "text-warning-vivid",
      },
    },
    defaultVariants: { tone: "live" },
  }
);

export const stationMarkText = cva("truncate");

export const stationEmpty = cva("flex flex-col items-center gap-1.5");
