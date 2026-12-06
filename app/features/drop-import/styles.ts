import { cva, type VariantProps } from "class-variance-authority";

export const modalContent = cva("sm:h-auto sm:max-h-[90vh] sm:max-w-xl");

export const modalHeader = cva("flex shrink-0 flex-col gap-5 px-4 pt-4 sm:px-6");

export const modalHeading = cva("flex min-h-9 flex-col justify-center gap-1.5", {
  variants: {
    minimizable: {
      true: "pr-22",
      false: "pr-12",
    },
  },
  defaultVariants: { minimizable: false },
});

export const modalBody = cva("flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pt-4 pb-5 sm:px-6");

export const dropzone = cva(
  "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-7 text-center transition-colors sm:py-10",
  {
    variants: {
      active: {
        true: "border-primary-400 bg-primary-500/10",
        false: "border-fg/15 hover:border-fg/30 bg-surface/30",
      },
    },
    defaultVariants: { active: false },
  }
);

export const dropzoneTitle = cva("text-fg text-sm font-medium");

export const dropzoneHint = cva("text-fg/50 text-xs");

export const progressWrap = cva("flex flex-col gap-2 py-2");

export const progressLabel = cva("text-fg/60 text-center text-xs tabular-nums");

export const progressNotice = cva("text-fg/50 text-center text-xs text-pretty");
export const sectionHeader = cva("text-fg/50 text-11 font-medium tracking-wide uppercase");

export const errorText = cva("text-destructive-vivid text-xs");

export const rejectedPanel = cva("border-destructive/25 bg-destructive/5 flex flex-col gap-1.5 rounded-lg border p-3");

export const rejectedRow = cva("flex items-baseline justify-between gap-3 text-xs");

export const rejectedName = cva("text-fg/80 min-w-0 truncate");

export const rejectedReason = cva("text-fg/50 shrink-0");

export const statusChip = cva("text-10 inline-flex shrink-0 items-center rounded px-1.5 py-0.5 font-medium", {
  variants: {
    tone: {
      neutral: "bg-fg/10 text-fg/60",
      active: "bg-primary-500/15 text-primary-400",
      info: "bg-secondary-500/15 text-secondary-400",
      success: "bg-success-vivid/15 text-success-vivid",
      warning: "bg-warning-vivid/15 text-warning-vivid",
      danger: "bg-destructive/15 text-destructive-vivid",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export const toneFill = cva("", {
  variants: {
    tone: {
      neutral: "bg-fg/35",
      active: "bg-primary-500",
      info: "bg-secondary-500",
      success: "bg-success-vivid",
      warning: "bg-warning-vivid",
      danger: "bg-destructive",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export const segmentTrack = cva("bg-fg/10 flex h-2 w-full gap-px overflow-hidden rounded-full");

export const segmentFill = cva("h-full transition-[width] duration-500 ease-out");

export const segmentLegend = cva("text-fg/60 flex flex-wrap gap-x-3 gap-y-1 text-xs");

export const segmentLegendItem = cva("flex items-center gap-1.5 tabular-nums");

export const segmentDot = cva("size-2 shrink-0 rounded-full");

export type StatusChipTone = NonNullable<VariantProps<typeof statusChip>["tone"]>;

export const progressHead = cva("flex items-baseline justify-between gap-3 text-13");

export const progressTitle = cva("text-fg font-medium");

export const progressTitleGroup = cva("flex items-center gap-1.5");

export const progressCount = cva("text-fg/60 shrink-0 tabular-nums");

export const needsBox = cva("border-warning-vivid/30 bg-warning-vivid/5 flex flex-col gap-1 rounded-xl border p-3");

export const checkTabs = cva("shrink-0");

export const checkToolbar = cva("flex shrink-0 items-center gap-2");

export const checkSearch = cva("min-w-0 flex-1");

export const tabEmpty = cva("text-fg/50 px-1 py-3 text-13");

export const needsRow = cva("flex flex-col", {
  variants: { divided: { true: "border-warning-vivid/20 border-t", false: "" } },
  defaultVariants: { divided: false },
});

export const needsRowLine = cva("flex min-w-0 items-center gap-2 px-1 py-2");

export const rowFileName = cva("text-fg min-w-0 flex-1 truncate text-sm");

export const useAnyway = cva("self-start");

export const detailsPanel = cva("flex min-w-0 flex-col gap-2 px-1 pb-3");

export const detailsHint = cva("text-fg/70 text-xs");

export const pickerHint = cva("text-fg/60 px-1 pb-2 text-xs");

export const needsPicker = cva("mx-1 mb-2");

export const fileInfo = cva("flex min-w-[10rem] flex-1 basis-40 flex-col");

export const fileName = cva("text-fg truncate text-sm");

export const fileMeta = cva("text-fg/50 truncate text-xs");

export const fileError = cva("text-destructive-vivid truncate text-xs");

export const rowActions = cva("flex shrink-0 items-center gap-2");

export const copyGroup = cva("flex flex-wrap gap-2");

export const copyOption = cva(
  "border-fg/15 bg-surface/40 hover:border-primary-400 text-12 inline-flex h-7.5 items-center gap-1.5 rounded-md border px-2.5 font-medium whitespace-nowrap disabled:opacity-50"
);

export const copyDot = cva("border-fg/35 size-3 shrink-0 rounded-full border-[1.5px]");

export const copyQuality = cva("text-fg/50 text-11 font-medium");

export const fileList = cva("flex flex-col gap-0.5");

export const fileRow = cva("flex items-center gap-2.5 rounded-lg px-2 py-1.5");

export const doneHeader = cva("flex items-center gap-3.5");

export const doneHeading = cva("flex min-w-0 flex-col gap-0.5");

export const doneTitle = cva("text-fg text-lg font-bold tracking-tight");

export const mosaic = cva(
  "bg-fg/10 grid size-16 shrink-0 grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-xl shadow-lg"
);

export const mosaicTile = cva("size-full object-cover", {
  variants: { span: { true: "col-span-2 row-span-2", false: "" } },
  defaultVariants: { span: false },
});

export const mosaicFallback = cva("text-fg/40 col-span-2 row-span-2 grid place-items-center");

export const waitingChip = cva(
  "bg-warning-vivid/15 text-warning-vivid text-12 inline-flex items-center gap-1.5 self-start rounded-md px-2 py-0.5 font-medium"
);

export const pickerSection = cva("border-fg/10 flex flex-col gap-2 border-t pt-3.5");

export const pickerTitle = cva("text-fg text-sm font-semibold");

export const pickerList = cva("flex max-h-49 flex-col gap-0.5 overflow-y-auto");

export const pickerRow = cva("flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-sm", {
  variants: {
    checked: {
      true: "border-primary-400/60 bg-primary-500/10",
      false: "hover:bg-fg/5 border-transparent",
    },
  },
  defaultVariants: { checked: false },
});

export const pickerRadio = cva("size-4 shrink-0 rounded-full", {
  variants: {
    checked: {
      true: "border-primary-500 border-[5px]",
      false: "border-fg/35 border-[1.5px]",
    },
  },
  defaultVariants: { checked: false },
});

export const pickerName = cva("min-w-0 flex-1 truncate");

export const pickerCount = cva("text-fg/50 text-xs tabular-nums");

export const pickerField = cva("text-fg/60 flex flex-col gap-1.5 text-xs");

export const pickerInclude = cva("text-fg/80 flex cursor-pointer items-center gap-2 pt-1 text-xs");

export const noticeBox = cva("flex items-center gap-3 rounded-xl border p-3.5", {
  variants: {
    tone: {
      success: "border-success-vivid/30 bg-success-vivid/10",
      danger: "border-destructive/30 bg-destructive/10 items-start",
    },
  },
  defaultVariants: { tone: "success" },
});

export const noticeIcon = cva("size-4.5 shrink-0", {
  variants: {
    tone: {
      success: "text-success-vivid",
      danger: "text-destructive-vivid mt-0.5",
    },
  },
  defaultVariants: { tone: "success" },
});

export const noticeText = cva("text-fg min-w-0 flex-1 text-sm");

export const noticeBody = cva("flex flex-col gap-1");

export const noticeTitle = cva("text-fg text-sm font-semibold");

export const noticeDetail = cva("text-fg/60 text-13");

export const noticeLink = cva("text-primary-400 shrink-0 text-sm underline underline-offset-4");

export const footerNote = cva("text-fg/60 text-xs");
