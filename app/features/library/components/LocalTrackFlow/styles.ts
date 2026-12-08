import { cva } from "class-variance-authority";

export const localDialog = cva("", {
  variants: {
    wide: {
      true: "sm:max-w-2xl",
      false: "sm:max-w-xl",
    },
  },
  defaultVariants: { wide: false },
});

export const songList = cva("flex flex-col");

export const stepBusy = cva("flex justify-center py-6");

export const joinActions = cva("flex flex-wrap items-center gap-2");
