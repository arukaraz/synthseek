import { cva } from "class-variance-authority";

export const builderFrame = cva("@container min-w-0");

export const builderLayout = cva(
  "grid grid-cols-[minmax(0,1fr)] items-start gap-5 @3xl:grid-cols-[21.25rem_minmax(0,1fr)]"
);

export const previewColumn = cva("flex min-w-0 flex-col items-center gap-4 py-5 @3xl:sticky @3xl:top-4");

export const previewStage = cva("relative size-[min(18.75rem,70vw)]");

export const previewFrame = cva("size-full overflow-hidden");

export const previewImage = cva("block size-full");

export const spotButton = cva(
  "focus-visible:ring-primary-500/60 absolute grid size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border text-xs font-semibold shadow-lg outline-none focus-visible:ring-2",
  {
    variants: {
      active: {
        true: "bg-primary-500 border-overlay-fg text-overlay-fg ring-primary-500/35 ring-4",
        false: "bg-surface-overlay/90 border-fg/35 text-fg",
      },
    },
    defaultVariants: { active: false },
  }
);

export const formPreview = cva("flex max-w-full min-w-0 flex-col items-center gap-2");

export const formPreviewScroller = cva("max-w-full");

export const formPreviewLabel = cva("text-fg/50 text-11 font-semibold uppercase tracking-wider");

export const spotsToggle = cva("flex items-center gap-2.5");

export const spotsLabel = cva("text-fg/80 text-sm");

export const accordion = cva("flex h-[37.5rem] flex-col gap-2 overflow-y-auto overscroll-contain pr-1");

export const sectionCard = cva("bg-surface-elevated shrink-0 rounded-xl border", {
  variants: {
    selected: {
      true: "border-primary-500/60",
      false: "border-fg/10",
    },
  },
  defaultVariants: { selected: false },
});

export const sectionHeading = cva("sticky top-0 z-2");

export const sectionHeader = cva(
  "bg-surface-elevated text-fg focus-visible:ring-primary-500/50 flex h-13 w-full cursor-pointer items-center gap-3 pr-2 pl-3.5 text-left outline-none focus-visible:ring-2",
  {
    variants: {
      open: {
        true: "border-fg/10 rounded-t-xl border-b",
        false: "rounded-xl",
      },
    },
    defaultVariants: { open: false },
  }
);

export const sectionBadge = cva("grid size-6 shrink-0 place-items-center rounded-full text-11 font-semibold", {
  variants: {
    selected: {
      true: "bg-primary-500 text-overlay-fg",
      false: "bg-fg/10 text-fg/80",
    },
  },
  defaultVariants: { selected: false },
});

export const sectionTitle = cva("flex min-w-0 flex-1 flex-col");

export const sectionName = cva("text-sm font-semibold");

export const sectionSub = cva("text-fg/60 truncate text-xs");

export const sectionChevron = cva("text-fg/60 grid size-8 shrink-0 place-items-center rounded-lg");

export const chevronGlyph = cva("size-4 transition-transform", {
  variants: {
    open: {
      true: "rotate-180",
      false: "",
    },
  },
  defaultVariants: { open: false },
});

export const sectionPanel = cva("@container px-4 pb-2");

export const groupHeader = cva(
  "bg-surface-elevated border-fg/10 text-fg/50 sticky top-13 z-1 -mx-4 border-y px-4 py-2 text-11 font-semibold uppercase tracking-wider"
);

export const sectionNote = cva("text-warning-vivid mt-1.5 mb-1 text-xs");

export const choiceCell = cva("col-span-2 flex justify-end");

export const switchCell = cva("col-span-2 flex justify-end");

export const fieldRow = cva("", {
  variants: {
    off: {
      true: "opacity-45 a11y-mode:opacity-100",
      false: "",
    },
  },
  defaultVariants: { off: false },
});
