import { cva } from "class-variance-authority";

export const typeResults = cva("flex flex-col gap-4 transition-opacity", {
  variants: {
    stale: { true: "opacity-60", false: "" },
  },
  defaultVariants: { stale: false },
});

export const toolbar = cva("flex flex-wrap items-center justify-between gap-3");

export const hideOwnedLabel = cva("text-fg/80 flex cursor-pointer items-center gap-2 text-sm");

export const hiddenNote = cva("text-fg/60 text-sm");

export const footer = cva("flex flex-col items-center gap-2 py-4");

export const endNote = cva("text-fg/50 text-center text-sm");
