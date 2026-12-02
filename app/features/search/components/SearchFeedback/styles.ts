import { cva } from "class-variance-authority";

export const genreNotice = cva(
  "border-fg/10 bg-fg/5 text-fg/80 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-sm"
);

export const genreNoticeLabel = cva("text-fg font-medium");

export const genreNoticeLink = cva(
  "text-primary-400 hover:text-primary-500 inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
);
