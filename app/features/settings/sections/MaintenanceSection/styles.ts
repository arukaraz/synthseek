import { cva } from "class-variance-authority";
import type { CSSProperties } from "react";

import { percent } from "./helpers";

export function spanStyle(from: number, width: number): CSSProperties {
  return { left: percent(from), width: percent(width) };
}

export function atStyle(at: number): CSSProperties {
  return { left: percent(at) };
}

export function progressStyle(fraction: number): CSSProperties {
  return { width: percent(fraction) };
}

export function insetSpanStyle(from: number, width: number): CSSProperties {
  return { marginLeft: percent(from), width: percent(width) };
}

export const maintenanceHeader = cva("flex flex-col gap-1");

export const maintenanceTitle = cva("inline-flex items-center gap-1.5");

export const quarantineListHeader = cva("flex items-center justify-between gap-3");

export const quarantineList = cva("flex max-h-96 flex-col gap-2 overflow-y-auto pr-1");

export const quarantineRow = cva("border-fg/10 bg-fg/[0.03] flex items-start gap-3 rounded-lg border p-3");

export const quarantineRowBody = cva("flex min-w-0 flex-1 flex-col gap-1");

export const quarantineFilename = cva("text-fg font-mono text-xs break-all");

export const quarantineMeta = cva("text-fg/55 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs");

export const quarantineReasonBadge = cva("bg-fg/10 text-fg/70 rounded-full px-2 py-0.5 text-11 font-medium");

export const quarantineTracksToggle = cva(
  "text-fg/70 hover:text-fg focus-visible:ring-primary-500 inline-flex items-center gap-1 rounded outline-none focus-visible:ring-2"
);

export const quarantineTrackList = cva("text-fg/60 flex flex-col gap-0.5 pt-1 text-xs");

export const quarantineValue = cva("text-fg text-sm font-medium");

export const coverArtSection = cva("flex flex-col gap-4");

export const coverArtHeader = cva("inline-flex items-center gap-1.5");

export const coverArtActions = cva("flex flex-wrap items-center gap-3");

export const coverArtNote = cva("text-fg/60 text-sm tabular-nums");

export const downloadedAlbumName = cva(
  "text-primary-400 truncate text-sm font-semibold underline-offset-2 hover:underline"
);

export const downloadedAlbumSource = quarantineReasonBadge;

export const downloadedAlbumsHeader = cva("flex flex-wrap items-center justify-between gap-3");

export const downloadedAlbumList = quarantineList;

export const downloadedAlbumRow = quarantineRow;

export const downloadedAlbumBody = quarantineRowBody;

export const downloadedAlbumMeta = quarantineMeta;

export const downloadedAlbumRelease = quarantineValue;

export const binSearchBox = cva("relative w-full min-w-0");

export const binSearch = cva(
  "bg-fg/5 focus:ring-accent/40 placeholder:text-fg/40 h-8 w-full rounded-md pr-2 pl-8 text-sm outline-none focus:ring-2"
);

export const binNoMatches = cva("text-fg/60 px-1 py-3 text-sm");

export const problemList = cva("flex flex-col gap-3");

export const problemRow = cva(
  "border-warning-vivid/30 bg-warning-vivid/15 flex items-start gap-3 rounded-lg border p-3 sm:p-4"
);

export const problemIcon = cva("text-warning-vivid mt-0.5 size-5 shrink-0");

export const problemBody = cva("flex min-w-0 flex-1 flex-col gap-1.5");

export const problemTitle = cva("text-fg text-sm font-semibold");

export const problemEffect = cva("text-fg/80 text-sm break-words");

export const problemFix = cva("bg-fg/5 text-fg/80 rounded-md px-2 py-1.5 font-mono text-xs break-words");

export const statusLoadError = cva("text-destructive-vivid text-sm");

export const statusLoading = cva("text-fg/60 text-sm");

export const diskUseGroupHeading = cva("text-fg/40 pt-2.5 pb-0.5 text-11 font-semibold uppercase tracking-wider");

export const diskUseList = cva("flex flex-col");

export const diskUseRow = cva(
  "border-fg/5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t py-2 first:border-t-0 sm:grid-cols-[minmax(0,14rem)_minmax(3.75rem,1fr)_5.75rem_10.5rem]"
);

export const diskUseName = cva(
  "text-fg focus-visible:ring-primary-500 min-w-0 truncate rounded text-left text-sm font-medium outline-none hover:underline focus-visible:ring-2"
);

export const diskUseLink = cva(
  "text-primary-400 focus-visible:ring-primary-500 inline-flex min-w-0 items-center gap-1 rounded text-sm font-medium outline-none hover:underline focus-visible:ring-2 [&_svg]:size-3.5 [&_svg]:shrink-0"
);

export const diskUseBarTrack = cva(
  "bg-fg/10 order-last col-span-2 h-1.5 overflow-hidden rounded-full sm:order-none sm:col-span-1"
);

export const diskUseBarFill = cva("h-full rounded-full", {
  variants: {
    over: {
      true: "bg-warning-vivid",
      false: "bg-primary-500/70",
    },
  },
  defaultVariants: { over: false },
});

export const diskUseFigure = cva("grid grid-cols-[1fr_1.5rem] items-baseline gap-x-1.5 sm:order-none");

export const diskUseNumber = cva("text-fg text-right text-sm font-semibold tracking-tight tabular-nums");

export const diskUseUnit = cva("text-fg/55 text-xs font-medium");

export const diskUseMuted = cva("text-fg/40 col-span-full text-right text-sm");

export const diskUseDetail = cva(
  "order-last col-span-2 flex items-center gap-1.5 text-xs tabular-nums sm:order-none sm:col-span-1",
  {
    variants: {
      over: {
        true: "text-warning-vivid",
        false: "text-fg/55",
      },
    },
    defaultVariants: { over: false },
  }
);

export const diskFigure = cva("flex flex-col items-end text-right");

export const diskFigureMain = cva("flex items-baseline gap-1.5");

export const diskFigureDetail = cva("text-fg/55 text-xs tabular-nums");

export const diskRowActions = cva("flex flex-wrap items-center justify-end gap-3");

export const diskRowNote = cva("text-fg/55 max-w-64 text-right text-sm");

export const leftoversBox = cva("border-fg/10 flex flex-col overflow-hidden rounded-lg border");

export const leftoverRow = cva(
  "border-fg/10 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-b px-3 py-2 text-sm last:border-b-0 sm:grid-cols-[minmax(0,1fr)_5rem_5.25rem_auto]"
);

export const leftoverName = cva("flex min-w-0 flex-col");

export const leftoverFile = cva("text-fg/85 truncate font-mono text-12");

export const leftoverFolder = cva("text-fg/45 truncate font-mono text-11");

export const leftoverSize = cva("text-fg/60 text-right whitespace-nowrap tabular-nums");

export const leftoverWhen = cva("text-fg/60 hidden text-right whitespace-nowrap sm:block");

export const leftoversNote = cva("text-fg/55 px-3 py-2 text-xs");

export const coversBusy = cva("text-fg/60 mt-1 flex items-center justify-end gap-1.5 text-xs");

export const artistPairsSection = cva("flex flex-col gap-4");

export const artistPairsHeader = cva("flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap");

export const artistPairsHeading = cva("flex min-w-0 flex-1 flex-col gap-1");

export const artistPairsPager = cva("flex w-full shrink-0 items-center justify-end gap-1.5 sm:w-auto");

export const artistPairsPosition = cva("text-fg/60 text-sm tabular-nums");

export const artistPairsProgress = cva("bg-fg/10 h-1 overflow-hidden rounded-full");

export const artistPairsProgressFill = cva("bg-primary-500 block h-full rounded-full transition-[width]");

export const artistPairReview = cva("flex flex-col gap-4");

export const artistPairReason = cva("flex flex-wrap items-center justify-center gap-2 text-center");

export const artistPairReasonPill = cva(
  "border-warning-vivid/30 bg-warning-vivid/10 text-warning-vivid inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
);

export const artistPairReasonText = cva("text-fg/60 text-sm");

export const artistPairPanels = cva("grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4");

export const artistPairPanel = cva(
  "border-fg/10 bg-fg/[0.03] flex min-w-0 flex-col gap-3 rounded-2xl border p-3 sm:items-center sm:p-5 sm:text-center"
);

export const artistPairIdentity = cva("flex min-w-0 items-center gap-3 sm:flex-col");

export const artistPairAvatarButton = cva(
  "focus-visible:ring-primary-400 shrink-0 rounded-full focus-visible:ring-2 focus-visible:outline-none"
);

export const artistPairAvatar = cva(
  "from-primary-500/20 to-accent-500/20 ring-fg/10 text-fg/70 relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-linear-to-br text-lg font-bold ring-1 sm:size-24 sm:text-2xl"
);

export const artistPairNames = cva("flex min-w-0 max-w-full flex-col gap-0.5");

export const artistPairName = cva("text-fg truncate text-lg font-bold tracking-tight sm:text-xl");

export const artistPairFans = cva("text-fg/55 text-xs");

export const artistPairHolds = cva("text-fg/70 text-sm");

export const artistPairCovers = cva("flex items-center gap-1.5 sm:justify-center");

export const artistPairCover = cva(
  "from-primary-500/20 to-accent-500/20 ring-fg/10 relative size-12 shrink-0 overflow-hidden rounded-md bg-linear-to-br ring-1"
);

export const artistPairPanelActions = cva("mt-auto grid w-full grid-cols-2 gap-2 pt-1 sm:grid-cols-1");

export const artistPairActions = cva("flex flex-wrap items-center justify-end gap-2 max-sm:justify-between");
