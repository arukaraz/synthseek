import { cva } from "class-variance-authority";

export const modalContent = cva("sm:h-auto sm:max-h-[90vh] sm:max-w-lg");

export const modalHeader = cva("flex flex-col gap-4 px-4 pt-4 pr-14 sm:px-6 sm:pt-6 sm:pr-16");

export const modalHeading = cva("flex flex-col gap-1.5");

export const modalBody = cva("flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pt-4 pb-5 sm:px-6");

export const dropzone = cva(
  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-7 text-center transition-colors sm:py-10",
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

export const sectionDivider = cva("text-fg/40 flex items-center gap-3 text-xs");

export const dividerLine = cva("bg-fg/10 h-px flex-1");

export const urlRow = cva("flex items-center gap-2");

export const urlInput = cva(
  "bg-surface/40 border-fg/15 focus:border-primary-400 text-fg h-9 flex-1 rounded-lg border px-3 text-sm outline-none"
);

export const errorText = cva("text-destructive-vivid text-xs");

export const progressHead = cva("text-13 flex items-baseline justify-between gap-3");

export const progressTitle = cva("text-fg font-medium");

export const progressCount = cva("text-fg/60 shrink-0 tabular-nums");

export const progressWrap = cva("flex flex-col gap-2 py-3");

export const reviewHeading = cva("flex min-w-0 flex-col gap-1");

export const reviewTitle = cva("text-fg truncate text-base font-bold tracking-tight");

export const reviewChips = cva("flex flex-wrap gap-1.5");

export const countChip = cva("text-10 inline-flex items-center rounded px-1.5 py-0.5 font-medium", {
  variants: {
    tone: {
      download: "bg-success-vivid/15 text-success-vivid",
      held: "bg-fg/10 text-fg/60",
    },
  },
  defaultVariants: { tone: "held" },
});

export const notFoundBox = cva("border-fg/12 bg-surface/30 flex flex-col gap-0.5 rounded-xl border p-3");

export const boxTitle = cva("text-fg/55 text-11 px-1 pb-1.5 font-medium tracking-wide uppercase");

export const notFoundRow = cva("flex flex-col");

export const notFoundLine = cva("flex items-center gap-2.5 p-1");

export const notFoundPicker = cva("mx-1 mb-2");

export const foundHead = cva("flex items-center justify-between gap-3");

export const sectionHeader = cva("text-fg/50 text-11 font-medium tracking-wide uppercase");

export const searchInput = cva(
  "bg-surface/40 border-fg/15 focus:border-primary-400 text-fg h-7.5 w-40 rounded-lg border px-2.5 text-xs outline-none"
);

export const foundList = cva("flex flex-col gap-0.5");

export const trackRow = cva("flex items-center gap-2.5 rounded-lg px-2 py-1.5");

export const trackThumb = cva("size-9 shrink-0 rounded object-cover");

export const trackThumbFallback = cva("bg-fg/10 size-9 shrink-0 rounded");

export const missingThumb = cva("bg-fg/10 size-8 shrink-0 rounded");

export const trackInfo = cva("flex min-w-0 flex-1 flex-col");

export const trackTitle = cva("text-fg truncate text-sm");

export const missingTitle = cva("text-fg/75 text-13 truncate");

export const trackArtist = cva("text-fg/50 truncate text-xs");

export const statusChip = cva("text-10 shrink-0 rounded px-1.5 py-0.5 font-medium", {
  variants: {
    status: {
      download: "bg-success-vivid/15 text-success-vivid",
      held: "bg-fg/10 text-fg/60",
      close: "bg-warning-vivid/15 text-warning-vivid",
      picked: "bg-primary-500/15 text-primary-400",
    },
  },
  defaultVariants: { status: "download" },
});

export const noticeBox = cva("border-destructive/30 bg-destructive/10 flex items-start gap-3 rounded-xl border p-3.5");

export const noticeIcon = cva("text-destructive-vivid mt-0.5 size-4.5 shrink-0");

export const noticeBody = cva("flex flex-col gap-1");

export const noticeTitle = cva("text-fg text-sm font-semibold");

export const noticeDetail = cva("text-fg/60 text-13");

export const doneHeading = cva("flex min-w-0 flex-col gap-0.5");

export const doneTitle = cva("text-fg text-lg font-bold tracking-tight");

export const doneLine = cva("text-fg/60 text-13");

export const doneRows = cva("border-fg/10 flex flex-col gap-0.5 border-t pt-3");

export const doneRow = cva("text-13 flex items-center gap-2.5 px-1 py-1.5");

export const doneDot = cva("size-2 shrink-0 rounded-full", {
  variants: {
    tone: {
      download: "bg-primary-400",
      held: "bg-success-vivid",
      missing: "bg-fg/35",
      failed: "bg-destructive-vivid",
    },
  },
  defaultVariants: { tone: "download" },
});

export const footerNote = cva("text-fg/60 text-xs");
