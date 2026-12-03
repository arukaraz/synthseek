import { cva } from "class-variance-authority";

export const indicatorRow = cva("items-center gap-x-2", {
  variants: {
    stacked: {
      true: "grid grid-cols-[auto_auto_auto] justify-start gap-y-0.5",
      false: "flex",
    },
  },
  defaultVariants: { stacked: false },
});

export const indicatorDetail = cva("col-start-2 flex");

export const indicatorLabel = cva("truncate text-xs font-medium", {
  variants: {
    hidden: {
      true: "hidden",
      false: "",
    },
  },
  defaultVariants: { hidden: false },
});

export const reasonButton = cva(
  "text-fg/40 hover:text-fg/70 focus-visible:text-fg/70 shrink-0 rounded transition-colors outline-none"
);
