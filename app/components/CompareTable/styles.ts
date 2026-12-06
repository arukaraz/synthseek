import { cva } from "class-variance-authority";

export const compareTable = cva("w-full table-fixed border-collapse text-xs");

export const compareHeadCell = cva("text-fg/40 px-1.5 pb-1 text-left text-10 font-medium tracking-wider uppercase");

export const compareLabelCell = cva("text-fg/50 border-fg/10 w-20 border-t px-1.5 py-1.5 align-top");

export const compareValueCell = cva("text-fg/80 border-fg/10 border-t px-1.5 py-1.5 align-top break-words");

export const compareMarkCell = cva(
  "border-fg/10 w-5 border-t py-1.5 text-center align-top font-bold [font-family:system-ui,sans-serif]",
  {
    variants: { differs: { true: "text-warning-vivid", false: "text-fg/40" } },
    defaultVariants: { differs: false },
  }
);

export const diffAdded = cva(
  "bg-warning-vivid/20 text-fg decoration-warning-vivid/70 rounded-sm px-0.5 underline decoration-wavy underline-offset-3"
);

export const diffRemoved = cva("text-fg/60 decoration-destructive-vivid/70 line-through");

export const compareMuted = cva("text-fg/50");

export const meterRow = cva("flex min-w-0 items-center gap-2");

export const meterTrack = cva("bg-fg/10 h-1.5 min-w-12 flex-1 overflow-hidden rounded-full");

export const meterFill = cva("block h-full rounded-full", {
  variants: { tone: { low: "bg-destructive-vivid", mid: "bg-warning-vivid" } },
  defaultVariants: { tone: "low" },
});

export const meterLabel = cva("text-fg/60 text-xs whitespace-nowrap tabular-nums");
