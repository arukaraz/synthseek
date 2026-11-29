import { cva } from "class-variance-authority";

export const modalContent = cva(
  [
    "flex w-full flex-col p-4 sm:p-6",
    "h-[100dvh] max-w-none !max-h-[100dvh] !top-0 !left-0 !translate-x-0 !rounded-none",
    "sm:h-auto sm:max-w-lg sm:!max-h-[90vh] sm:!top-[50%] sm:!left-[50%] sm:!translate-x-[-50%] sm:!translate-y-[-50%] sm:!rounded-2xl",
  ].join(" ")
);

export const modalBody = cva("flex min-h-0 flex-1 flex-col gap-3.5");

export const modalHeader = cva("flex flex-col gap-1 pr-10");

export const modalTitle = cva("font-semibold");

export const modalDescription = cva("text-fg-muted text-13");

export const linkForm = cva("flex items-center gap-2");

export const linkBox = cva("relative min-w-0 flex-1");

export const linkIcon = cva("text-fg-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2");

export const linkInput = cva("pl-9");

export const linkError = cva("text-destructive-vivid flex items-center gap-1.5 text-13");

export const linkErrorIcon = cva("size-4 shrink-0");

export const idleBox = cva(
  "border-fg/15 text-fg-muted flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-7 text-center text-13"
);

export const idleIcon = cva("size-5.5");

export const readingBlock = cva("flex flex-col gap-2.5");

export const readingLine = cva("text-fg-muted flex items-center gap-2 text-13");

export const readingRow = cva("bg-fg/10 h-9 rounded-lg");

export const loadedBlock = cva("flex min-h-0 flex-1 flex-col gap-3.5");

export const summaryCard = cva("border-fg/10 bg-fg/5 flex items-center gap-3 rounded-xl border p-2.5");

export const summaryCover = cva("bg-fg/10 size-12 shrink-0 overflow-hidden rounded-lg", {
  variants: {
    mosaic: {
      true: "grid grid-cols-2 grid-rows-2",
      false: "grid",
    },
  },
});

export const summaryCoverTile = cva("relative block");

export const summaryText = cva("min-w-0 flex-1");

export const summaryName = cva("text-fg truncate text-15 font-semibold");

export const summaryMeta = cva("text-fg-muted truncate text-xs");

export const summaryLink = cva(
  "text-primary-400 focus-visible:ring-primary-500/40 inline-flex shrink-0 items-center gap-1 rounded text-xs hover:underline focus-visible:ring-2 focus-visible:outline-none"
);

export const summaryLinkIcon = cva("size-3.5");

export const previewNote = cva("text-fg-muted -mt-1 flex items-center gap-1.5 text-xs");

export const previewNoteIcon = cva("size-3.5 shrink-0");

export const trackListScroller = cva(
  "focus-visible:ring-primary-500/40 -mx-2 min-h-24 flex-1 overflow-y-auto rounded-lg [scrollbar-width:thin] focus-visible:ring-2 focus-visible:outline-none sm:max-h-68 sm:flex-none"
);

export const trackList = cva("flex flex-col");

export const trackRow = cva("hover:bg-fg/5 flex items-center gap-2.5 rounded-lg px-2 py-1.5");

export const trackNumber = cva("text-fg-muted w-5 shrink-0 text-right text-xs tabular-nums");

export const trackThumb = cva("bg-fg/10 relative size-9 shrink-0 overflow-hidden rounded-md");

export const trackText = cva("flex min-w-0 flex-1 flex-col");

export const trackTitle = cva("text-fg truncate text-sm font-medium");

export const trackByline = cva("text-fg-muted truncate text-xs");

export const trackLengthText = cva("text-fg-muted shrink-0 text-xs tabular-nums");

export const syncRow = cva("border-fg/10 flex items-center justify-between gap-3 border-t pt-3");

export const syncLabel = cva("text-fg text-sm font-medium");

export const syncDescription = cva("text-fg-muted text-xs");

export const footerRow = cva("flex justify-end gap-2 [&>*]:flex-1 sm:[&>*]:flex-none");
