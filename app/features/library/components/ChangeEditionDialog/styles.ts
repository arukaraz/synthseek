import { cva } from "class-variance-authority";

export const changeDialog = cva("sm:max-w-2xl");

export const dialogBody = cva("mt-5 flex min-w-0 flex-col gap-4");

export const dialogFooter = cva("mt-5 gap-2");

export const sectionLabel = cva("text-fg/50 text-11 font-medium tracking-wide uppercase");

export const editionRow = cva(
  "grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      picked: {
        true: "border-primary-500/60 bg-primary-500/10",
        false: "hover:bg-fg/5 border-transparent",
      },
    },
    defaultVariants: { picked: false },
  }
);

export const editionChips = cva("flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2");

export const fileRow = cva(
  "border-fg/10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b p-3 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
);

export const fileName = cva("text-fg col-span-full min-w-0 truncate font-mono text-11 sm:col-span-1");

export const fileSong = cva("text-fg/80 min-w-0 truncate text-sm");

export const loadingBox = cva("flex justify-center py-8");

export const retryAction = cva("mt-2");
