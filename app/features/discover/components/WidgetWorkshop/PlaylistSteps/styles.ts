import { cva } from "class-variance-authority";

export const stack = cva("flex min-w-0 flex-1 flex-col gap-2");

export const line = cva("flex min-w-0 flex-wrap items-center gap-2 [&>button]:w-auto [&>button]:max-w-full");

export const slotRow = cva(
  "grid min-w-0 grid-cols-[1.125rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-1.5 @[34rem]:grid-cols-[1.375rem_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
);

export const slotNumber = cva("text-fg/50 text-right font-mono text-11");

export const slotCell = cva("min-w-0 [&>button]:w-full", {
  variants: {
    alone: {
      true: "col-span-2 @[34rem]:col-span-1",
      false: "",
    },
    linked: {
      true: "@[34rem]:col-span-2",
      false: "",
    },
  },
  defaultVariants: { alone: false, linked: false },
});

export const linkedNote = cva("text-fg/60 text-xs");

export const slotName = cva("col-span-2 col-start-2 min-w-0 @[34rem]:col-start-auto", {
  variants: {
    wide: {
      true: "@[34rem]:col-span-2",
      false: "@[34rem]:col-span-1",
    },
  },
  defaultVariants: { wide: false },
});

export const listOptions = cva("mt-3 flex min-w-0 flex-col gap-2");

export const pushEnd = cva("ml-auto");

export const whereHead = cva("flex min-h-10 min-w-0 items-center justify-between gap-2");

export const whereTools = cva("ml-auto flex shrink-0 items-center gap-1");

export const ruleItems = cva("border-fg/10 divide-fg/10 flex flex-col divide-y overflow-hidden rounded-lg border");

export const ruleItem = cva("bg-fg/[0.03] flex min-w-0 items-center gap-2 py-1 pr-1 pl-1");

export const slotActions = cva(
  "col-span-2 col-start-2 flex justify-end gap-1 @[34rem]:col-span-1 @[34rem]:col-start-auto"
);

export const slotMessage = cva("text-warning-vivid col-span-full -mt-0.5 pl-6 text-11");

export const hint = cva("text-fg/60 text-xs");

export const lengthSlider = cva("accent-primary-500 w-40 max-w-full");

export const lengthValue = cva("text-fg text-sm font-semibold tabular-nums");

export const dayRow = cva("bg-fg/5 inline-flex flex-wrap gap-0.5 rounded-lg p-0.5");

export const dayChip = cva(
  "focus-visible:ring-primary-400 rounded-md px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-2",
  {
    variants: {
      selected: {
        true: "bg-primary-500/25 text-primary-400",
        false: "text-fg/60 hover:text-fg",
      },
    },
    defaultVariants: { selected: false },
  }
);

export const clockInput = cva("w-36 tabular-nums");

export const outsideShare = cva("flex flex-col gap-1");

export const expireCard = cva("border-fg/10 bg-fg/5 flex min-w-0 flex-col gap-3 rounded-xl border p-3");

export const expireToggle = cva("text-fg flex cursor-pointer items-center gap-2 text-sm");

export const expireRows = cva(
  "border-fg/10 grid grid-cols-1 items-center gap-x-4 gap-y-1.5 border-t pt-3 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-y-3"
);

export const expireLabel = cva("text-fg/60 mt-2 text-xs font-medium first:mt-0 sm:mt-0");

export const expireHelp = cva("text-fg/50 col-span-full mt-2 text-xs sm:mt-0");
