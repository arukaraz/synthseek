import { cva } from "class-variance-authority";

export const ticketLink = cva(
  "text-fg/80 border-fg/15 hover:bg-fg/10 focus-visible:ring-primary-400 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium outline-none focus-visible:ring-2 [&_svg]:size-4",
  {
    variants: { compact: { true: "w-9 justify-center px-0", false: "" } },
    defaultVariants: { compact: false },
  }
);
