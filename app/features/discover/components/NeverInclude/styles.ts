import { cva } from "class-variance-authority";

export const vetoBlock = cva("flex min-w-0 flex-col gap-1.5");

export const vetoLabel = cva("text-fg/70 text-xs font-medium");

export const vetoTagList = cva("flex flex-wrap gap-1.5");

export const vetoTag = cva(
  "border-fg/15 text-fg inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border py-0.5 pr-1 pl-2.5 text-xs"
);

export const vetoTagText = cva("min-w-0 truncate");

export const tagStar = cva("text-accent-400 size-3.5 shrink-0 fill-current");

export const tagKind = cva("text-fg/45 text-10 uppercase");

export const controlsRoot = cva("flex w-full min-w-0 flex-col gap-2");

export const controlsRow = cva("flex min-w-0 flex-wrap items-start gap-2", {
  variants: { rating: { true: "", false: "sm:flex-nowrap" } },
});

export const searchSlot = cva("order-last w-full min-w-0", {
  variants: { rating: { true: "", false: "sm:order-none sm:w-auto sm:flex-1" } },
});

export const copySlot = cva("ml-auto shrink-0", {
  variants: { rating: { true: "", false: "sm:ml-0" } },
});

export const kindTrigger = cva("min-w-32 shrink-0 justify-between");

export const kindLabel = cva("min-w-0 flex-1 truncate text-left");

export const kindCheck = cva("text-primary-400");

export const copyMenu = cva("w-64");

export const copyTitle = cva("text-fg/50 px-3 pt-1 pb-0.5 text-xs");

export const copyName = cva("min-w-0 flex-1 truncate");

export const copyCount = cva("text-fg/50 text-xs");

export const copyNone = cva("text-fg/60 px-3 py-2 text-xs");

export const ratingBox = cva("border-fg/10 flex w-full min-w-0 flex-col gap-2 rounded-lg border px-3 py-2.5");

export const ratingLine = cva("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1");

export const ratingText = cva("text-fg/80 text-sm whitespace-nowrap");

export const ratingStars = cva("flex items-center gap-0.5");

export const ratingStar = cva(
  "focus-visible:ring-primary-400 grid size-8 place-items-center rounded-md outline-none focus-visible:ring-2 [&_svg]:size-4.5",
  { variants: { lit: { true: "text-accent-400 [&_svg]:fill-current", false: "text-fg/30 hover:text-fg/60" } } }
);

export const ratingHint = cva("text-fg/50 text-xs");
