import { cva } from "class-variance-authority";

export const stationNameLine = cva("flex min-w-0 items-center gap-2");

export const stationMark = cva("inline-flex shrink-0 items-center gap-1 text-10 font-semibold whitespace-nowrap", {
  variants: {
    tone: {
      live: "text-primary-400",
      failed: "text-destructive-vivid",
    },
  },
  defaultVariants: { tone: "live" },
});

export const stationMarkIcon = cva("size-3.5");

export const stationRowTrailing = cva("flex shrink-0 items-center gap-1");

export const addStationTrigger = cva("h-9 shrink-0");

export const addStationIconTrigger = cva(
  "text-primary-400 hover:bg-fg/10 grid size-10 shrink-0 place-items-center rounded-full transition-colors"
);

export const addStationDialog = cva("min-h-[450px] sm:max-w-xl");

export const stationDialogTitleRow = cva(
  "flex min-w-0 items-center justify-center gap-1.5 outline-none sm:justify-start"
);

export const stationDialogDescription = cva("sr-only");

export const stationDialogBody = cva("flex min-h-0 min-w-0 flex-1 flex-col gap-4");

export const stationDialogTabPanel = cva("flex min-h-0 min-w-0 flex-1 flex-col");

export const stationDialogPanel = cva("flex min-h-0 min-w-0 flex-1 flex-col gap-4");

export const directoryControls = cva("flex min-w-0 flex-col gap-3 sm:flex-row");

export const directoryTextField = cva("min-w-0 flex-1");

export const directoryCountryField = cva("min-w-0 sm:w-56");

export const directoryResults = cva("flex max-h-[min(20rem,40dvh)] min-w-0 flex-col overflow-y-auto");

export const directoryRow = cva("border-fg/10 flex min-w-0 items-center gap-3 border-b py-2.5 last:border-b-0");

export const directoryRowText = cva("flex min-w-0 flex-1 flex-col gap-0.5");

export const directoryRowName = cva("text-fg truncate text-sm font-medium");

export const directoryRowMeta = cva("text-fg/60 truncate text-xs");

export const directoryRowFormat = cva("text-fg/60 shrink-0 text-xs whitespace-nowrap");

export const directoryRowStatus = cva("text-fg/60 shrink-0 text-xs font-medium");

export const directoryHint = cva("text-fg/60 text-sm");

export const directoryIdleHint = cva("text-fg/60 flex flex-1 items-center justify-center text-center text-sm");

export const directoryNote = cva("text-fg/50 text-xs");

export const directoryState = cva("flex min-h-24 items-center justify-center text-center");

export const fieldStack = cva("flex min-w-0 flex-col gap-1.5");

export const fieldLabel = cva("text-fg/80 text-sm font-medium");

export const addressRow = cva("flex min-w-0 items-center gap-2");

export const addressField = cva("min-w-0 flex-1");

export const foundBlock = cva("flex min-w-0 flex-col gap-3");

export const dialogActions = cva("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end");
