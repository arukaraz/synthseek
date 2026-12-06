import { cva } from "class-variance-authority";

export const disclosureToggle = cva(
  "text-fg/60 hover:bg-fg/10 hover:text-fg focus-visible:ring-primary-500/60 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
);

export const disclosureIcon = cva("size-4 transition-transform", {
  variants: { expanded: { true: "rotate-180", false: "" } },
  defaultVariants: { expanded: false },
});
