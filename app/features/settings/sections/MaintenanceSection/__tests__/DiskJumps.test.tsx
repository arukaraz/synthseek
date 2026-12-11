import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createMockMutation, createMockQuery } from "@test/mocks/trpc.mock";

import type { DiskUsage } from "../types";

const MIB = 1024 * 1024;

const glow = vi.hoisted(() => vi.fn());

const usage: DiskUsage = {
  dataFolder: {
    covers: null,
    recycleBin: null,
    heldForReview: null,
    database: { sizeBytes: 74 * MIB },
    unfinishedUploads: { sizeBytes: 67 * MIB, batchCount: 6 },
  },
  downloadsFolder: {
    leftovers: { sizeBytes: 2048 * MIB, fileCount: 108, waitingForDownloads: false },
    downloadedAlbums: null,
  },
};

vi.mock("@utils/hash-target-glow", () => ({ triggerHashTargetGlow: glow }));

vi.mock("@hooks/api/mutations/settings/useDownloadsFolder", () => ({
  useRemoveEmptyFolders: () => createMockMutation(),
  useDeleteLeftover: () => createMockMutation(),
}));

vi.mock("@hooks/api/queries/useDiskUsage", () => ({
  useDiskUsage: () => createMockQuery(usage),
  useEmptyFolders: () => createMockQuery({ emptyCount: 2, folderCount: 3 }),
  useLeftovers: () => createMockQuery(undefined),
  useDatabaseUsage: () =>
    createMockQuery({
      sizeBytes: 74 * MIB,
      copies: { count: 10, sizeBytes: 740 * MIB, keep: 10, keepBounds: { min: 1, max: 50 } },
    }),
}));

vi.mock("@hooks/api/mutations/settings/useDatabaseCopies", () => ({
  useUpdateDatabaseCopiesKept: () => createMockMutation(),
}));

import { DatabaseCard } from "../DatabaseCard";
import { DiskUseCard } from "../DiskUseCard";
import { TemporaryFilesCard } from "../TemporaryFilesCard";

const rows = enSettings.maintenance.disk.use.rows;

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Disk use jumps to the cards", () => {
  it.each([
    [rows.database, "disk.database"],
    [rows.unfinishedUploads, "disk.unfinishedUploads"],
    [rows.leftovers, "disk.leftovers"],
  ])("sends %s to an element that carries %s", async (name, anchor) => {
    const { container } = render(
      <>
        <DiskUseCard />
        <TemporaryFilesCard />
        <DatabaseCard />
      </>
    );

    await userEvent.click(screen.getByRole("button", { name }));

    expect(glow).toHaveBeenCalledWith(anchor);
    expect(container.querySelector(`[data-anchor-target="${anchor}"]`)).not.toBeNull();
  });
});
