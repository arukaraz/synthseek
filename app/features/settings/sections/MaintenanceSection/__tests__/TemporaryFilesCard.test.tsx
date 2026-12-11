import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TooltipProvider } from "@components/ui/Tooltip";
import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import {
  createErrorQuery,
  createLoadingQuery,
  createMockMutation,
  createMockQuery,
  type MockQueryResult,
} from "@test/mocks/trpc.mock";

import type { DiskUsage } from "../types";

interface EmptyFolders {
  emptyCount: number;
  folderCount: number;
}

interface Leftovers {
  files: { path: string; sizeBytes: number; modifiedAt: Date }[];
  fileCount: number;
  sizeBytes: number;
  truncated: boolean;
  waitingForDownloads: boolean;
}

const MIB = 1024 * 1024;
const GIB = 1024 * MIB;

const removeFolders = createMockMutation();
const deleteLeftover = createMockMutation();
let usageQuery: MockQueryResult<DiskUsage>;
let foldersQuery: MockQueryResult<EmptyFolders>;
let leftoversQuery: MockQueryResult<Leftovers>;
const leftoversEnabled = vi.hoisted(() => ({ calls: [] as boolean[] }));

vi.mock("@hooks/api/mutations/settings/useDownloadsFolder", () => ({
  useRemoveEmptyFolders: () => removeFolders,
  useDeleteLeftover: () => deleteLeftover,
}));

vi.mock("@hooks/api/queries/useDiskUsage", () => ({
  useDiskUsage: () => usageQuery,
  useEmptyFolders: () => foldersQuery,
  useLeftovers: (enabled: boolean) => {
    leftoversEnabled.calls.push(enabled);
    return leftoversQuery;
  },
}));

import { TemporaryFilesCard } from "../TemporaryFilesCard";

const copy = enSettings.maintenance.disk.temp;

function usage(
  over: {
    uploads?: DiskUsage["dataFolder"]["unfinishedUploads"];
    leftovers?: DiskUsage["downloadsFolder"]["leftovers"];
  } = {}
) {
  usageQuery = createMockQuery<DiskUsage>({
    dataFolder: {
      covers: null,
      recycleBin: null,
      heldForReview: null,
      database: null,
      unfinishedUploads: over.uploads === undefined ? { sizeBytes: 67 * MIB, batchCount: 6 } : over.uploads,
    },
    downloadsFolder: {
      leftovers:
        over.leftovers === undefined
          ? { sizeBytes: 2 * GIB, fileCount: 108, waitingForDownloads: false }
          : over.leftovers,
      downloadedAlbums: null,
    },
  });
}

function folders(over: Partial<EmptyFolders> = {}) {
  foldersQuery = createMockQuery<EmptyFolders>({ emptyCount: 7, folderCount: 52, ...over });
}

function listing(over: Partial<Leftovers> = {}) {
  leftoversQuery = createMockQuery<Leftovers>({
    files: [{ path: "Album/01 - One.flac", sizeBytes: 30 * MIB, modifiedAt: new Date("2026-06-04T04:15:00") }],
    fileCount: 108,
    sizeBytes: 2 * GIB,
    truncated: false,
    waitingForDownloads: false,
    ...over,
  });
}

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

beforeEach(() => {
  usage();
  folders();
  listing();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  leftoversEnabled.calls = [];
});

function rowOf(label: string): HTMLElement {
  const row = screen.getByText(label).closest("[data-anchor-target]");
  if (!(row instanceof HTMLElement)) throw new Error(`no row for ${label}`);
  return row;
}

describe("TemporaryFilesCard", () => {
  it("lists the three rows in the demo order under the card title", () => {
    render(<TemporaryFilesCard />);

    expect(screen.getByText(copy.title)).toBeInTheDocument();
    const labels = [copy.uploads.label, copy.leftovers.label, copy.folders.label];
    const nodes = labels.map((label) => screen.getByText(label));
    nodes.slice(1).forEach((node, index) => {
      expect(nodes[index].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  });

  it("puts the anchors the Disk use rows jump to on the uploads and leftovers rows", () => {
    render(<TemporaryFilesCard />);

    expect(rowOf(copy.uploads.label)).toHaveAttribute("data-anchor-target", "disk.unfinishedUploads");
    expect(rowOf(copy.leftovers.label)).toHaveAttribute("data-anchor-target", "disk.leftovers");
    expect(rowOf(copy.folders.label)).toHaveAttribute("data-anchor-target", "disk.emptyFolders");
  });

  describe("unfinished uploads", () => {
    it("shows the size with its number and unit apart, and the batches", () => {
      render(<TemporaryFilesCard />);

      const row = rowOf(copy.uploads.label);
      expect(within(row).getByText("67.0")).toBeInTheDocument();
      expect(within(row).getByText("MB")).toBeInTheDocument();
      expect(within(row).getByText("6 batches")).toBeInTheDocument();
      expect(within(row).queryByRole("button")).not.toBeInTheDocument();
    });

    it("says it could not be read when the server could not measure it", () => {
      usage({ uploads: null });
      render(<TemporaryFilesCard />);

      expect(within(rowOf(copy.uploads.label)).getByText(enSettings.maintenance.disk.use.states.unread)).toBeVisible();
    });

    it("shows the loading and error lines in the row", () => {
      usageQuery = createLoadingQuery<DiskUsage>();
      const { unmount } = render(<TemporaryFilesCard />);
      expect(within(rowOf(copy.uploads.label)).getByText(copy.loading)).toBeInTheDocument();
      unmount();

      usageQuery = createErrorQuery<DiskUsage>(new Error("boom"));
      render(<TemporaryFilesCard />);
      expect(within(rowOf(copy.uploads.label)).getByText(copy.loadError)).toBeInTheDocument();
    });
  });

  describe("left in the downloads folder", () => {
    it("shows the count, the room they take and the expander with the count", () => {
      render(<TemporaryFilesCard />);

      const row = rowOf(copy.leftovers.label);
      expect(within(row).getByText("108")).toBeInTheDocument();
      expect(within(row).getByText("files")).toBeInTheDocument();
      expect(within(row).getByText("2.0 GB")).toBeInTheDocument();
      expect(within(row).getByRole("button", { name: "Show the 108 files" })).toHaveAttribute("aria-expanded", "false");
    });

    it("does not fetch the list until it is opened, then hides it again", async () => {
      render(<TemporaryFilesCard />);

      expect(leftoversEnabled.calls.length).toBeGreaterThan(0);
      expect(leftoversEnabled.calls.every((enabled) => enabled === false)).toBe(true);
      expect(screen.queryByText("One.flac")).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole("button", { name: "Show the 108 files" }));

      expect(leftoversEnabled.calls.at(-1)).toBe(true);
      expect(screen.getByText("01 - One.flac")).toBeInTheDocument();

      await userEvent.click(screen.getByRole("button", { name: copy.leftovers.hide }));

      expect(screen.queryByText("01 - One.flac")).not.toBeInTheDocument();
    });

    it("shows None and no expander when nothing was left behind", () => {
      usage({ leftovers: { sizeBytes: 0, fileCount: 0, waitingForDownloads: false } });
      render(<TemporaryFilesCard />);

      const row = rowOf(copy.leftovers.label);
      expect(within(row).getByText(copy.leftovers.none)).toBeInTheDocument();
      expect(within(row).queryByRole("button")).not.toBeInTheDocument();
    });

    it("shows a muted waiting line instead of figures and no expander while a download runs", () => {
      usage({ leftovers: { sizeBytes: 0, fileCount: 0, waitingForDownloads: true } });
      render(<TemporaryFilesCard />);

      const row = rowOf(copy.leftovers.label);
      expect(within(row).getByText(copy.leftovers.waiting)).toBeInTheDocument();
      expect(within(row).queryByText(copy.leftovers.none)).not.toBeInTheDocument();
      expect(within(row).queryByRole("button")).not.toBeInTheDocument();
    });

    it("hides the expander even when the waiting server still reports a count", () => {
      usage({ leftovers: { sizeBytes: 2 * GIB, fileCount: 108, waitingForDownloads: true } });
      render(<TemporaryFilesCard />);

      const row = rowOf(copy.leftovers.label);
      expect(within(row).getByText(copy.leftovers.waiting)).toBeInTheDocument();
      expect(within(row).queryByText("108")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /show the/i })).not.toBeInTheDocument();
    });

    it("says it could not be read when the folder could not be measured", () => {
      usage({ leftovers: null });
      render(<TemporaryFilesCard />);

      expect(
        within(rowOf(copy.leftovers.label)).getByText(enSettings.maintenance.disk.use.states.unread)
      ).toBeInTheDocument();
    });

    it("uses the singular for one file", () => {
      usage({ leftovers: { sizeBytes: 5 * MIB, fileCount: 1, waitingForDownloads: false } });
      render(<TemporaryFilesCard />);

      const row = rowOf(copy.leftovers.label);
      expect(within(row).getByText("file")).toBeInTheDocument();
      expect(within(row).getByRole("button", { name: copy.leftovers.show_one })).toBeInTheDocument();
    });
  });

  describe("empty folders", () => {
    it("shows how many of the folders are empty", () => {
      render(<TemporaryFilesCard />);

      expect(within(rowOf(copy.folders.label)).getByText("7 of 52 folders")).toBeInTheDocument();
    });

    it("locks Remove empty folders with its reason when none is empty", async () => {
      folders({ emptyCount: 0, folderCount: 52 });
      render(
        <TooltipProvider>
          <TemporaryFilesCard />
        </TooltipProvider>
      );

      const row = rowOf(copy.folders.label);
      expect(within(row).getByText(copy.folders.none)).toBeInTheDocument();
      const locked = within(row).getByRole("button", { name: copy.folders.action });
      expect(locked).toHaveAttribute("aria-disabled", "true");
      await userEvent.hover(locked);
      expect((await screen.findAllByText(copy.folders.locked)).length).toBeGreaterThan(0);
      await userEvent.click(locked);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(removeFolders.mutate).not.toHaveBeenCalled();
    });

    it("asks with the count, then removes only after confirmation", async () => {
      render(<TemporaryFilesCard />);

      await userEvent.click(screen.getByRole("button", { name: copy.folders.action }));
      const dialog = await screen.findByRole("dialog");
      expect(within(dialog).getByText("Remove 7 empty folders?")).toBeInTheDocument();
      expect(within(dialog).getByText(copy.folders.confirmMessage)).toBeInTheDocument();
      expect(removeFolders.mutate).not.toHaveBeenCalled();

      await userEvent.click(within(dialog).getByRole("button", { name: copy.folders.action }));

      expect(removeFolders.mutate).toHaveBeenCalledTimes(1);
    });

    it("does not remove anything when the dialog is cancelled", async () => {
      render(<TemporaryFilesCard />);

      await userEvent.click(screen.getByRole("button", { name: copy.folders.action }));
      const dialog = await screen.findByRole("dialog");
      await userEvent.click(within(dialog).getByRole("button", { name: /cancel/i }));

      expect(removeFolders.mutate).not.toHaveBeenCalled();
    });

    it("shows the loading and error lines in the row", () => {
      foldersQuery = createLoadingQuery<EmptyFolders>();
      const { unmount } = render(<TemporaryFilesCard />);
      expect(within(rowOf(copy.folders.label)).getByText(copy.loading)).toBeInTheDocument();
      unmount();

      foldersQuery = createErrorQuery<EmptyFolders>(new Error("boom"));
      render(<TemporaryFilesCard />);
      expect(within(rowOf(copy.folders.label)).getByText(copy.loadError)).toBeInTheDocument();
    });
  });
});
