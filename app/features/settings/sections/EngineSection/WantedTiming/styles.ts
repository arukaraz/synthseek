import { cva } from "class-variance-authority";

export const timingSection = cva("flex flex-col gap-4");

export const timingHeader = cva("flex flex-wrap items-center justify-between gap-2");

export const timingGroups = cva("flex flex-col gap-4", {
  variants: { off: { true: "opacity-60", false: "" } },
  defaultVariants: { off: false },
});

export const timingGroup = cva(
  "border-fg/10 grid gap-3 border-t pt-4 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10"
);

export const timingGroupText = cva("flex flex-col gap-0.5");

export const timingGroupTitle = cva("text-fg text-sm font-medium");

export const timingGroupDescription = cva("text-fg/55 text-xs");

export const timingRows = cva("flex flex-col gap-3");

export const timingRow = cva(
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto_2rem]"
);

export const timingRowText = cva("order-1 flex min-w-0 flex-wrap items-baseline gap-x-2");

export const timingRowLabel = cva("text-fg/85 text-sm");

export const timingRowControl = cva("order-3 col-span-2 flex items-center gap-2 sm:order-2 sm:col-span-1");

export const timingRowRemove = cva("order-2 justify-self-end sm:order-3", {
  variants: { empty: { true: "hidden sm:block", false: "" } },
  defaultVariants: { empty: false },
});

export const timingValue = cva("flex-1 sm:w-20 sm:flex-none");

export const timingUnit = cva("flex-1 sm:w-28 sm:flex-none");

export const timingUnitText = cva("text-fg/60 flex-1 px-3 text-sm sm:w-28 sm:flex-none");

export const timingFollows = cva("text-fg/60 text-sm");

export const timingAdd = cva("text-primary-400 -ml-3 self-start");
