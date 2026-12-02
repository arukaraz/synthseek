import { cva, type VariantProps } from "class-variance-authority";

export const modalContainer = cva("h-modal-max bg-surface/95 !flex flex-col gap-0 overflow-hidden p-0 shadow-2xl", {
  variants: {
    size: {
      lg: "max-w-4xl",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

export type ModalContainerProps = VariantProps<typeof modalContainer>;

export const backButton = cva("flex items-center gap-2 text-sm transition-colors", {
  variants: {
    color: {
      muted: "text-fg/60 hover:text-fg",
    },
    spacing: {
      mb3: "mb-3",
    },
  },
  defaultVariants: {
    color: "muted",
    spacing: "mb3",
  },
});

export type BackButtonProps = VariantProps<typeof backButton>;

export const filterTabsContainer = cva("mb-4 flex items-center gap-2 overflow-x-auto px-4 sm:px-6", {
  variants: {},
  defaultVariants: {},
});

export type FilterTabsContainerProps = VariantProps<typeof filterTabsContainer>;
