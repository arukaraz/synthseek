import { cva } from "class-variance-authority";

export const countBadge = cva(
  "absolute top-1.5 left-1.5 z-2 inline-flex items-center gap-1 rounded-md bg-veil/55 px-1.5 py-0.5 text-11 font-semibold tabular-nums text-overlay-fg backdrop-blur-sm"
);

export const statusDot = cva("size-1.5 shrink-0 rounded-full");

export const statusIcon = cva("hidden size-3 shrink-0 a11y-mode:block");
