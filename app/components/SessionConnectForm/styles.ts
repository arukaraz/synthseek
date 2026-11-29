import { cva } from "class-variance-authority";

export const sessionForm = cva("flex w-full max-w-lg flex-col gap-3 text-left");

export const sessionCopy = cva("text-fg/70 text-xs leading-relaxed");

export const guideToggle = cva(
  "text-primary-400 hover:text-fg focus-visible:ring-primary-500/40 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium outline-none focus-visible:ring-2"
);

export const guideChevron = cva("size-3.5 transition-transform", {
  variants: { open: { true: "rotate-180", false: "" } },
});

export const guideList = cva(
  "border-fg/10 bg-fg/[0.03] text-fg/80 list-decimal space-y-1.5 rounded-lg border py-3 pr-3 pl-8 text-xs leading-relaxed"
);

export const sessionField = cva(
  "border-fg/15 bg-fg/5 text-fg placeholder:text-fg/30 focus:border-primary-500/50 focus:ring-primary-500/30 h-32 w-full resize-y rounded-lg border p-3 font-mono text-xs outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
);

export const sessionActions = cva("flex flex-wrap items-center gap-2");
