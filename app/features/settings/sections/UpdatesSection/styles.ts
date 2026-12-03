import { cva } from "class-variance-authority";

export const pageRoot = cva("mx-auto flex w-full max-w-3xl flex-col p-4 sm:p-6 lg:p-10");

export const headerRoot = cva("mb-7 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-start sm:justify-between");
export const headerTitleBlock = cva("flex flex-col gap-2");
export const headerActions = cva("flex flex-wrap items-center gap-2");
export const titleRow = cva("flex items-center gap-2");
export const title = cva("text-fg text-2xl font-extrabold tracking-tight sm:text-3xl");
export const titleInfo = cva("text-fg/40");
export const metaRow = cva("text-fg/55 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm");
export const metaVersion = cva(
  "text-fg bg-fg/5 ring-fg/10 rounded-md px-2 py-0.5 font-mono text-xs font-medium ring-1"
);
export const metaSep = cva("text-fg/35");
export const metaChecked = cva("text-fg/45 font-mono text-xs");
export const checkButton = cva(
  "text-fg/70 bg-fg/[0.03] ring-fg/15 hover:text-fg hover:bg-fg/[0.06] inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold ring-1 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
);

export const timeline = cva("relative mt-2 pl-9");
export const timelineLine = cva(
  "pointer-events-none absolute top-2 bottom-4 left-4 w-0.5 rounded bg-linear-to-b from-secondary-500/80 via-primary-500/50 to-fg/10"
);
export const entry = cva("relative mb-7 last:mb-3.5");

export const node = cva("ring-background absolute grid place-items-center rounded-full ring-4", {
  variants: {
    variant: {
      latest: "top-2 -left-7 size-4.5 bg-secondary-500 shadow-[0_0_18px_-2px_var(--color-secondary-500)]",
      new: "top-2 -left-7 size-4.5 bg-secondary-500/90",
      current: "bg-primary-500 top-2 -left-7 size-4.5",
      past: "bg-fg/35 top-3 -left-6 size-2.5",
    },
  },
  defaultVariants: { variant: "past" },
});
export const nodePing = cva("absolute inline-flex size-full animate-ping rounded-full bg-secondary-500/70");
export const nodeCheck = cva("text-primary-foreground size-3");

export const card = cva("rounded-2xl border", {
  variants: {
    variant: {
      latest:
        "border-secondary-500/30 from-secondary-500/[0.06] to-primary-500/[0.04] bg-linear-to-b p-5 shadow-[0_0_32px_-12px_var(--color-secondary-500)] sm:p-6",
      new: "border-secondary-500/20 bg-fg/[0.02] p-4 sm:p-5",
      current: "border-fg/10 from-fg/[0.025] to-fg/[0.006] bg-linear-to-b p-4 sm:p-5",
      past: "border-fg/10 bg-fg/[0.013] p-3.5 sm:p-4",
    },
  },
  defaultVariants: { variant: "past" },
});

export const cardTopPast = cva("flex items-start justify-between gap-3");
export const cardTop = cva("mb-1.5 flex items-start justify-between gap-3");
export const cardActions = cva("flex shrink-0 items-center gap-2");
export const vRow = cva("flex flex-wrap items-center gap-2");
export const vRowPast = cva("flex flex-wrap items-center gap-2");

export const version = cva("font-mono font-bold", {
  variants: {
    variant: {
      latest: "text-secondary-400 text-base sm:text-lg",
      new: "text-secondary-400 text-sm",
      current: "text-fg text-sm sm:text-base",
      past: "text-fg/60 text-sm",
    },
  },
  defaultVariants: { variant: "past" },
});

export const badge = cva("rounded px-1.5 py-0.5 font-mono text-9 font-bold tracking-caps uppercase", {
  variants: {
    tone: {
      new: "bg-secondary-500/20 text-secondary-400 ring-1 ring-secondary-500/40",
      current: "bg-primary-500/18 text-primary-400 ring-primary-500/40 ring-1",
    },
  },
});

export const date = cva("text-fg/45 font-mono text-11");

export const headline = cva("font-bold tracking-tight", {
  variants: {
    variant: {
      latest: "text-fg mb-3 text-base sm:text-lg",
      new: "text-fg mb-3 text-sm sm:text-base",
      current: "text-fg mb-3 text-sm sm:text-base",
      past: "text-fg/70 text-sm font-semibold",
    },
  },
  defaultVariants: { variant: "past" },
});

export const expandButton = cva(
  "text-fg/55 ring-fg/10 hover:text-fg hover:bg-fg/5 inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 transition-colors"
);
export const expandIcon = cva("size-3.5 transition-transform");
export const pastBody = cva("mt-3");

export const endWrap = cva("relative mt-1");
export const endNode = cva(
  "border-fg/40 bg-background absolute top-0 -left-6 size-2.5 rounded-full border border-dashed"
);
export const endLink = cva(
  "text-primary-400 inline-flex items-center gap-1.5 pl-3.5 text-13 font-semibold hover:underline"
);

export const loadingState = cva("flex items-center justify-center py-10");
export const emptyState = cva(
  "border-fg/10 bg-fg/5 text-fg/55 flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center text-sm"
);
