import { cva } from "class-variance-authority";

export const strip = cva("border-fg/10 mt-4 flex shrink-0 flex-col gap-3 border-t px-4 py-3.5 sm:px-6", {
  variants: { hiddenOnPhone: { true: "max-md:hidden", false: "" } },
  defaultVariants: { hiddenOnPhone: false },
});

export const stripProgress = cva("flex flex-col gap-2");

export const legendTotal = cva("text-fg/80 ml-auto flex items-center gap-1.5 tabular-nums");

export const panes = cva(
  "border-fg/10 grid min-h-0 flex-1 grid-cols-1 border-t md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
);

export const paneList = cva(
  "flex min-h-0 flex-col gap-3.5 overflow-y-auto px-4 pt-4 pb-5 sm:px-6 md:overflow-hidden md:pr-4 md:pb-4",
  {
    variants: { hiddenOnPhone: { true: "max-md:hidden", false: "" } },
    defaultVariants: { hiddenOnPhone: false },
  }
);

export const paneDetail = cva(
  "border-fg/10 bg-surface-sunken/60 min-h-0 overflow-y-auto px-4 pt-4 pb-5 sm:px-6 md:border-l md:px-5",
  {
    variants: { hiddenOnPhone: { true: "max-md:hidden", false: "" } },
    defaultVariants: { hiddenOnPhone: false },
  }
);

export const tabsRow = cva("flex shrink-0 items-center gap-1");

export const listScroll = cva("flex flex-col gap-0.5 md:-mr-2 md:min-h-0 md:flex-1 md:overflow-y-auto md:pr-2");

export const stack = cva("flex min-w-0 flex-col gap-3.5");

export const actions = cva("flex flex-wrap items-center gap-2");

export const actionsEnd = cva("ml-auto");

export const backRow = cva("flex items-center gap-2 md:hidden");

export const backLabel = cva("text-fg/60 text-xs");

export const reviewRow = cva("cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary-400", {
  variants: { dimmed: { true: "opacity-60", false: "" } },
  defaultVariants: { dimmed: false },
});

export const checkSlot = cva("flex size-4 shrink-0 items-center justify-center");

export const thumbFallback = cva("bg-fg/10 text-fg/40 grid place-items-center");

export const fileHead = cva("flex min-w-0 flex-col gap-2");

export const songList = cva("flex flex-col gap-1");

export const songChipsBelow = cva("mt-1 flex flex-wrap gap-1.5 sm:hidden");

export const songChipsBeside = cva("hidden shrink-0 items-center gap-1.5 sm:flex");

export const lineInput = cva(
  "border-fg/20 text-fg placeholder:text-fg/30 hover:border-fg/40 focus:border-primary-400 h-8 w-full min-w-0 rounded-none border-0 border-b bg-transparent px-0 text-sm transition-colors outline-none disabled:opacity-50"
);

export const lineSelect = cva(
  "border-fg/20 text-fg hover:border-fg/40 focus:border-primary-400 [&>option]:bg-surface [&>option]:text-fg h-8 w-full min-w-0 cursor-pointer rounded-none border-0 border-b bg-transparent px-0 text-sm transition-colors outline-none disabled:opacity-50"
);

export const lineSearch = cva(
  "border-fg/20 text-fg/40 hover:border-fg/40 focus-within:border-primary-400 flex min-w-0 flex-1 items-center gap-2 border-b transition-colors"
);

export const lineSearchInput = cva(
  "text-fg placeholder:text-fg/30 h-8 w-full min-w-0 border-0 bg-transparent px-0 text-sm outline-none"
);

export const finderHead = cva("flex items-center gap-2");

export const finderBusy = cva("flex justify-center py-3");

export const editorTable = cva("w-full table-fixed border-collapse text-xs");

export const editorHead = cva("text-fg/40 px-1.5 pb-1 text-left text-10 font-medium tracking-wider uppercase");

export const editorLabel = cva("text-fg/50 w-28 px-1.5 py-1 text-left align-middle font-normal");

export const editorValue = cva("px-1.5 py-1 align-middle");

export const blockTitleRow = cva("flex items-center gap-1.5");

export const blockTitle = cva("text-fg text-sm font-medium");

export const block = cva("flex flex-col gap-2");

export const twinCopy = cva("flex min-w-0 flex-col gap-1.5");

export const twinCopyLine = cva("flex items-center gap-2");

export const twinCopyAudition = cva("min-w-0 flex-1");

export const copyChoices = cva("mt-3 flex flex-wrap items-center gap-2");

export const readingLine = cva("flex items-center gap-2.5");

export const albumHead = cva("flex items-center gap-3.5");

export const albumCover = cva("size-16 shrink-0 overflow-hidden rounded-xl object-cover shadow-lg");

export const mappingTable = cva("mt-0");

export const mappingRow = cva("sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-2");

export const mappingName = cva("col-span-full flex min-w-0 items-baseline gap-2");

export const mappingFileName = cva("min-w-0");

export const mappingLength = cva("block shrink-0");

export const formGrid = cva("grid grid-cols-1 gap-3 sm:grid-cols-2");

export const eachFileList = cva("flex flex-col gap-2");

export const eachFileRow = cva("grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2");

export const centeredNote = cva("text-fg/50 px-1 py-3 text-center text-13");

export const footerSelected = cva("text-fg/60 text-xs max-sm:hidden");

export const hiddenInput = cva("hidden");

export const noticeAction = cva("mt-2");
