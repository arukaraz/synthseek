import { cva } from "class-variance-authority";

export const stepList = cva("grid auto-cols-fr grid-flow-col gap-2");

export const stepItem = cva("flex min-w-0 flex-col gap-1.5");

export const stepBar = cva("h-1 rounded-full", {
  variants: {
    reached: {
      true: "from-primary-500 to-accent-500 bg-linear-to-r",
      false: "bg-fg/10",
    },
  },
  defaultVariants: { reached: false },
});

export const stepLabel = cva("truncate text-xs", {
  variants: {
    current: {
      true: "text-fg font-semibold",
      false: "text-fg/60",
    },
  },
  defaultVariants: { current: false },
});
