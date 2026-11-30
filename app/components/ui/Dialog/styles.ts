import { cva } from "class-variance-authority";

export const dialogHeader = cva("flex flex-col space-y-1.5 text-center sm:text-left", {
  variants: { closeShown: { true: "px-8 sm:pr-8 sm:pl-0", false: "" } },
  defaultVariants: { closeShown: false },
});

export const dialogLayer = cva("[&_*]:[backdrop-filter:none]");

export const dialogFrame = cva("relative z-10 flex h-full min-h-0 flex-col");

export const dialogContent = cva(
  "border-fg/10 bg-surface/95 from-primary-600/15 to-accent-600/15 fixed z-50 w-full border bg-linear-to-br shadow-2xl duration-200",
  {
    variants: {
      animation: {
        default:
          "left-[50%] grid grid-cols-1 max-w-lg translate-x-[-50%] gap-6 rounded-2xl p-6 top-4 max-h-[calc(100dvh-1rem-env(safe-area-inset-bottom,0px))] overflow-y-auto sm:top-[50%] sm:max-h-[90vh] sm:translate-y-[-50%] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        panel:
          "inset-0 flex h-[100dvh] max-h-[100dvh] flex-col gap-0 overflow-hidden p-0 sm:inset-auto sm:left-[50%] sm:top-[50%] sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 sm:data-[state=open]:zoom-in-95 sm:data-[state=closed]:zoom-out-95",
        sheet:
          "inset-x-0 bottom-0 max-h-[85dvh] short-window:overflow-y-auto rounded-t-2xl sm:inset-x-auto sm:left-[50%] sm:bottom-auto sm:top-[50%] sm:max-w-sm sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=closed]:slide-out-to-bottom-0 sm:data-[state=open]:zoom-in-95 sm:data-[state=closed]:zoom-out-95",
      },
    },
    defaultVariants: {
      animation: "default",
    },
  }
);
