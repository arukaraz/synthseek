import { cva } from "class-variance-authority";

export const ratingPicker = cva("flex items-center");

export const ratingCorner = cva(
  "bg-surface-overlay text-10 absolute -right-0.5 -bottom-0.5 rounded-full px-1 leading-4 font-bold"
);

export const stageRating = cva("flex flex-col items-center gap-1", {
  variants: {
    align: {
      start: "md:items-start",
      center: "",
    },
  },
});

export const stageRatingStars = cva("flex", {
  variants: {
    align: {
      start: "md:-ml-1.5",
      center: "",
    },
  },
});

export const stageRatingCaption = cva("text-fg-muted text-11");

export const menuRating = cva("flex items-center gap-2", {
  variants: {
    place: {
      menu: "py-1 pr-1.5 pl-8",
      sheet: "py-0.5 pr-1 pl-3",
    },
  },
  defaultVariants: { place: "sheet" },
});

export const menuRatingLabel = cva("text-fg/70 flex min-w-0 flex-1 items-center gap-2 text-sm");

export const menuRatingStars = cva("bg-fg/5 flex shrink-0 items-center rounded-full px-0.5");

export const menuRatingStar = cva("grid size-6 shrink-0 cursor-pointer place-items-center rounded-full px-0 py-0", {
  variants: {
    lit: {
      true: "text-accent-400 focus:text-accent-400 hover:text-accent-400",
      false: "text-fg/30 focus:text-accent-400 hover:text-accent-400",
    },
  },
});

export const menuRatingStarIcon = cva("size-4", {
  variants: {
    lit: {
      true: "fill-current",
      false: "",
    },
  },
});

export const starGroup = cva("flex shrink-0 items-center");

export const starButton = cva(
  "focus-visible:ring-primary-400 hover:text-accent-400 grid size-7 shrink-0 place-items-center rounded-md transition-colors outline-none focus-visible:ring-2",
  {
    variants: {
      lit: {
        true: "text-accent-400",
        false: "text-fg/30",
      },
    },
  }
);

export const starIcon = cva("", {
  variants: {
    size: {
      row: "size-4",
      stage: "size-6",
    },
    lit: {
      true: "fill-current",
      false: "",
    },
  },
  defaultVariants: { size: "row" },
});

export const rateName = cva("group/name relative flex min-w-0 items-center gap-1");

export const rateNameContent = cva("contents", {
  variants: {
    hidden: {
      true: "invisible",
      false: "",
    },
  },
});

export const rateNamePicker = cva("absolute top-1/2 -left-1.5 z-1 -translate-y-1/2");

export const starBadge = cva(
  "focus-visible:ring-primary-400 a11y-mode:opacity-100 relative inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-1.5 text-xs font-semibold tabular-nums opacity-0 transition-opacity outline-none group-focus-within/name:opacity-100 group-hover/name:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 [@media(hover:none)]:opacity-100",
  {
    variants: {
      rated: {
        true: "text-accent-400",
        false: "text-fg/40 hover:text-fg/70",
      },
      hidden: {
        true: "invisible",
        false: "",
      },
    },
  }
);
