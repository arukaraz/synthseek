import { cva } from "class-variance-authority";

export const noticeList = cva("flex flex-col gap-1");

export const noticeLink = cva("underline underline-offset-2 hover:opacity-80");

export const validationError = cva(
  "flex items-start gap-2 rounded-md border border-destructive-tint/30 bg-destructive-tint/10 p-2.5 text-xs text-destructive-pale"
);

export const disabledOverlay = cva("flex flex-col gap-4 transition-opacity", {
  variants: {
    disabled: {
      true: "pointer-events-none opacity-40",
      false: "opacity-100",
    },
  },
  defaultVariants: { disabled: false },
});

export const cardNotice = cva("text-warning-vivid text-xs");

export const chainMark = cva("bg-fg/10 text-fg/70 flex size-7 shrink-0 items-center justify-center rounded-full");

export const downloadedAlbumsLink = cva("text-primary-400 text-sm underline-offset-2 hover:underline");

export const attentionRow = cva("flex flex-1 items-center gap-2");

export const attentionIcon = cva(
  "a11y-mode:size-6 inline-flex shrink-0 cursor-help items-center justify-center rounded-full outline-none focus-visible:ring-2",
  {
    variants: {
      tone: {
        warning: "text-warning-vivid focus-visible:ring-warning-vivid/60",
        danger: "text-destructive-vivid focus-visible:ring-destructive-vivid/60",
      },
    },
  }
);

export const attentionLink = cva(
  "ml-auto shrink-0 cursor-pointer rounded-sm text-xs font-medium underline underline-offset-2 outline-none hover:no-underline focus-visible:ring-2",
  {
    variants: {
      tone: {
        warning: "text-warning-vivid focus-visible:ring-warning-vivid/60",
        danger: "text-destructive-vivid focus-visible:ring-destructive-vivid/60",
      },
    },
  }
);
