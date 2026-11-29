import { cva } from "class-variance-authority";

export const feedbackNote = cva("text-fg/70 flex max-w-2xl flex-col gap-2 px-1 text-sm leading-relaxed");

export const feedbackLink = cva(
  "text-primary-400 hover:text-fg focus-visible:ring-primary-500/40 inline-flex w-fit items-center gap-1.5 rounded-md font-medium underline underline-offset-4 outline-none focus-visible:ring-2"
);
