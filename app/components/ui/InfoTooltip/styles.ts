import { cva } from "class-variance-authority";

export const infoTooltipTrigger = cva(
  "text-fg/40 hover:text-fg/80 a11y-mode:size-6 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors focus-visible:text-fg/80 focus-visible:ring-primary-400 focus-visible:ring-2"
);

export const infoTooltipContent = cva("max-w-xs leading-snug");

export const infoTooltipBody = cva("flex flex-col gap-1");

export const infoTooltipTitle = cva("text-fg text-xs font-semibold");

export const infoTooltipText = cva("text-fg/80 text-xs leading-snug");

export const infoTooltipList = cva("text-fg/70 mt-0.5 list-disc space-y-0.5 pl-4 text-11 leading-snug");

export const infoTooltipLink = cva(
  "text-primary-400 mt-1.5 inline-flex items-center gap-1 text-11 font-medium underline-offset-2 hover:underline"
);
