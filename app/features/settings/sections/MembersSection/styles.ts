import { cva } from "class-variance-authority";

export const toolbarActions = cva("flex flex-wrap items-center justify-start gap-2 sm:justify-end");

export const bulkBar = cva("border-fg/10 bg-fg/5 mb-3 flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2");

export const bulkCount = cva("text-fg/70 text-sm font-medium");

export const bulkSpacer = cva("flex-1");

export const userCell = cva("flex min-w-0 items-center gap-3");

export const userAvatar = cva(
  "bg-fg/10 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full"
);

export const userName = cva("text-fg truncate text-sm font-medium");

export const userEmail = cva("text-fg/50 truncate text-xs");

export const requestCount = cva("text-fg/60 text-sm tabular-nums");

export const joinedDate = cva("text-fg/50 text-xs whitespace-nowrap");

export const quotaLines = cva("text-fg/60 flex flex-col text-xs whitespace-nowrap tabular-nums");

export const actionsCell = cva("flex items-center justify-end gap-1.5");

export const pill = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1",
  {
    variants: {
      tone: {
        pending: "bg-warning-tint/15 text-warning-soft ring-warning-tint/30",
        local: "ring-fg/10 bg-fg/5 text-fg/60",
      },
    },
  }
);

export const signInChips = cva("m-0 flex list-none flex-wrap gap-1 p-0");

export const pendingBadge = cva("mt-1");

export const waysInList = cva("flex flex-col gap-2");

export const waysInRow = cva(
  "border-fg/10 bg-fg/5 flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
);

export const waysInName = cva("text-fg min-w-0 truncate text-sm");

export const waysInNote = cva("text-fg/60 text-xs");

export const oidcTestRow = cva("flex flex-wrap items-center gap-3");

export const oidcTestMeta = cva("text-fg/60 text-xs");

export const membersTabPanel = cva("flex flex-col gap-5 sm:gap-6");

export const lockedSwitchHint = cva("inline-flex cursor-not-allowed [&>*]:pointer-events-none");

export const presetAction = cva("relative inline-flex");

export const importList = cva("flex max-h-80 flex-col gap-1 overflow-y-auto");

export const importRow = cva("hover:bg-fg/5 flex items-center gap-3 rounded-lg p-2 transition-colors", {
  variants: {
    disabled: {
      true: "opacity-50",
      false: "cursor-pointer",
    },
  },
});

export const importEmpty = cva("text-fg/60 py-8 text-center text-sm");

export const memberPresetDialog = cva("max-h-[90dvh] overflow-y-auto sm:max-w-lg");

export const memberPresetBody = cva("flex flex-col gap-6");

export const memberPresetLoading = cva("text-fg/60 text-sm");

export const memberPresetTitleRow = cva("flex min-w-0 items-center gap-1.5 outline-none");

export const memberPresetDescription = cva("sr-only");

export const memberPresetFollow = cva("flex flex-col gap-1");

export const memberPresetFollowLabel = cva("text-fg/60 text-sm");

export const memberPresetFollowValue = cva("text-fg text-sm font-semibold");

export const memberPresetFollowLink = cva("mt-2 self-start text-sm");
