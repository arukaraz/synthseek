import { cva } from "class-variance-authority";

export const alphabetIndexRoot = cva(
  "absolute top-1 right-0 bottom-1 z-20 flex touch-none flex-col items-center justify-start select-none [container-type:size]",
  {
    variants: {
      layout: {
        rail: "w-7",
        grid: "w-12",
      },
    },
    defaultVariants: { layout: "rail" },
  }
);

export const alphabetIndexStrip = cva("max-h-full w-full", {
  variants: {
    layout: {
      rail: "flex flex-col items-stretch",
      grid: "grid grid-cols-2 content-start",
    },
  },
  defaultVariants: { layout: "rail" },
});

export const alphabetIndexLetter = cva(
  "flex shrink-0 items-center justify-center leading-none font-bold tabular-nums transition-colors",
  {
    variants: {
      layout: {
        rail: "h-[min(1.375rem,calc(100cqh/27))] text-[min(0.875rem,calc(100cqh/27*0.8))]",
        grid: "size-6 text-sm",
      },
      state: {
        idle: "text-primary-400",
        active: "text-fg scale-125",
        empty: "text-fg/25",
      },
    },
    defaultVariants: { layout: "rail", state: "idle" },
  }
);

export const alphabetIndexBubble = cva(
  "bg-primary-500 text-primary-foreground pointer-events-none absolute grid size-14 -translate-y-1/2 place-items-center rounded-full rounded-br-md text-2xl font-extrabold shadow-xl",
  {
    variants: {
      layout: {
        rail: "right-10",
        grid: "right-15",
      },
    },
    defaultVariants: { layout: "rail" },
  }
);
