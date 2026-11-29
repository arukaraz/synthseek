import { cva } from "class-variance-authority";

export const dockViewport = cva(
  "pointer-events-none fixed inset-x-0 bottom-[var(--height-bottom-nav)] z-10000 flex flex-col items-stretch px-3 pb-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end sm:px-0 sm:pb-0"
);

export const dockStack = cva(
  "pointer-events-none flex max-h-[calc(100svh-var(--height-bottom-nav)-2rem)] flex-col items-stretch gap-2 overflow-y-auto sm:max-h-[calc(100svh-6rem)] sm:items-end"
);

export const dockCard = cva(
  "pointer-events-auto border-fg/15 bg-surface/95 w-full overflow-hidden rounded-2xl border shadow-2xl sm:w-80",
  {
    variants: {
      status: {
        running: "shadow-status-syncing/15",
        complete: "shadow-success-vivid/15",
        partial: "shadow-warning-vivid/20",
        failed: "shadow-destructive-vivid/20",
      },
    },
    defaultVariants: { status: "running" },
  }
);

export const dockHeader = cva("flex items-center gap-3 p-3");

export const dockRingWrap = cva("relative grid size-8 shrink-0 place-items-center");

export const dockRing = cva("dock-ring absolute inset-0", {
  variants: {
    status: {
      running: "",
      complete: "dock-ring-complete",
      partial: "dock-ring-partial",
      failed: "dock-ring-failed",
    },
  },
  defaultVariants: { status: "running" },
});

export const dockRingText = cva("text-fg relative z-10 text-10 font-semibold tabular-nums");

export const dockHeaderIndicator = cva("grid size-8 shrink-0 place-items-center");

export const dockStatusIcon = cva("dock-status-glyph size-7", {
  variants: {
    status: {
      running: "text-success-strong",
      complete: "text-success-strong",
      partial: "text-warning-strong",
      failed: "text-destructive-strong",
    },
  },
  defaultVariants: { status: "complete" },
});

export const dockTitleBlock = cva("min-w-0 flex-1");

export const dockTitle = cva("text-fg truncate text-13 font-bold leading-tight");

export const dockSubtitle = cva("text-fg-muted text-11 leading-tight", {
  variants: {
    wrap: {
      true: "whitespace-normal",
      false: "truncate",
    },
  },
  defaultVariants: { wrap: false },
});

export const dockSubtitleCount = cva("text-status-syncing font-semibold tabular-nums");

export const dockSubtitleCountFailed = cva("text-destructive-vivid font-semibold tabular-nums");

export const dockLink = cva(
  "text-primary-400 focus-visible:ring-primary-500/40 mt-1 inline-block rounded text-xs font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
);

export const dockProgress = cva("px-3 pb-3");

export const dockProgressTrack = cva("bg-fg/10");

export const dockButtons = cva("flex shrink-0 items-center gap-0.5");

export const dockIconButton = cva(
  "text-fg-muted hover:bg-fg/10 hover:text-fg grid size-7 place-items-center rounded-lg transition-colors"
);

export const dockBody = cva("flex flex-col gap-0.5 overflow-y-auto px-2 pb-2");

export const dockItemRow = cva("flex items-center gap-2 rounded-lg px-2 py-1.5", {
  variants: {
    importing: {
      true: "bg-status-syncing/10",
      false: "",
    },
  },
  defaultVariants: { importing: false },
});

export const dockItemIcon = cva("dock-item-glyph grid size-4 shrink-0 place-items-center");

export const dockItemNameBlock = cva("flex min-w-0 flex-1 flex-col");

export const dockItemName = cva("text-fg/80 min-w-0 truncate text-xs");

export const dockItemReason = cva("min-w-0 truncate text-11 leading-tight", {
  variants: {
    tone: {
      error: "text-destructive-vivid/80",
      muted: "text-fg-muted",
    },
  },
  defaultVariants: { tone: "error" },
});

export const dockMobileMeta = cva("text-fg-muted truncate text-11");
