import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createErrorQuery, createLoadingQuery, createMockQuery } from "@test/mocks/trpc.mock";

import type { DiskUsage } from "../types";

const MIB = 1024 * 1024;
const GIB = 1024 * MIB;

const state = vi.hoisted(() => ({ usage: undefined as unknown, glow: vi.fn() }));

vi.mock("@hooks/api/queries/useDiskUsage", () => ({ useDiskUsage: () => state.usage }));
vi.mock("@utils/hash-target-glow", () => ({ triggerHashTargetGlow: state.glow }));

import { DiskUseCard } from "../DiskUseCard";

const copy = enSettings.maintenance.disk.use;

function usage(over: Partial<DiskUsage["dataFolder"]> = {}, downloads: Partial<DiskUsage["downloadsFolder"]> = {}) {
  const value: DiskUsage = {
    dataFolder: {
      covers: { sizeBytes: 512 * MIB, maxSizeBytes: GIB, ready: true },
      recycleBin: { sizeBytes: 306 * MIB, fileCount: 44 },
      heldForReview: { sizeBytes: 125 * MIB, fileCount: 8 },
      database: { sizeBytes: 74 * MIB },
      unfinishedUploads: { sizeBytes: 67 * MIB, batchCount: 6 },
      ...over,
    },
    downloadsFolder: {
      leftovers: { sizeBytes: 2 * GIB, fileCount: 108, waitingForDownloads: false },
      downloadedAlbums: { sizeBytes: 0, albumCount: 0 },
      ...downloads,
    },
  };
  state.usage = createMockQuery(value);
}

function rowOf(name: string): HTMLElement {
  const row = screen.getByText(name).closest("li");
  if (!row) throw new Error(`no row for ${name}`);
  return row;
}

function barOf(row: HTMLElement): HTMLElement | null {
  return row.querySelector<HTMLElement>('[aria-hidden="true"] > div');
}

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("DiskUseCard", () => {
  it("groups the rows under the two folder headings, in the demo order", () => {
    usage();
    render(<DiskUseCard />);

    const groups = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    expect(groups).toEqual([copy.groups.data, copy.groups.downloads]);

    const dataGroup = screen.getByRole("region", { name: copy.groups.data });
    const namesIn = (group: HTMLElement) =>
      within(group)
        .getAllByRole("listitem")
        .map((li) => li.querySelector("button, a")?.textContent);
    expect(namesIn(dataGroup)).toEqual([
      copy.rows.covers,
      copy.rows.recycleBin,
      copy.rows.heldForReview,
      copy.rows.database,
      copy.rows.unfinishedUploads,
    ]);
    expect(namesIn(screen.getByRole("region", { name: copy.groups.downloads }))).toEqual([
      copy.rows.leftovers,
      copy.rows.downloadedAlbums,
    ]);
  });

  it("scales every bar against the largest row of the whole card", () => {
    usage();
    render(<DiskUseCard />);

    expect(barOf(rowOf(copy.rows.leftovers))?.style.width).toBe("100%");
    expect(barOf(rowOf(copy.rows.covers))?.style.width).toBe("25%");
    expect(barOf(rowOf(copy.rows.recycleBin))?.style.width).toBe(`${(306 / 2048) * 100}%`);
  });

  it("shows the number and the unit apart, with the detail in its own column", () => {
    usage();
    render(<DiskUseCard />);

    const row = rowOf(copy.rows.recycleBin);
    expect(within(row).getByText("306.0")).toBeInTheDocument();
    expect(within(row).getByText("MB")).toBeInTheDocument();
    expect(within(row).getByText("44 files")).toBeInTheDocument();
    expect(within(row).queryByText("306.0 MB")).not.toBeInTheDocument();
  });

  it("names the limit for covers under it", () => {
    usage();
    render(<DiskUseCard />);

    const row = rowOf(copy.rows.covers);
    expect(within(row).getByText("limit 1 GB")).toBeInTheDocument();
    expect(row.querySelector("svg")).toBeNull();
  });

  it("warns, with the alert icon, when covers are over their limit", () => {
    usage({ covers: { sizeBytes: 2 * GIB, maxSizeBytes: GIB, ready: true } });
    render(<DiskUseCard />);

    const row = rowOf(copy.rows.covers);
    expect(within(row).getByText("over its 1 GB limit")).toBeInTheDocument();
    expect(row.querySelector("svg")).not.toBeNull();
  });

  it("reads Empty, with no bar, for a store at zero", () => {
    usage();
    render(<DiskUseCard />);

    const row = rowOf(copy.rows.downloadedAlbums);
    expect(within(row).getByText(copy.empty)).toBeInTheDocument();
    expect(barOf(row)).toBeNull();
  });

  it("says a store could not be read, with no bar and no figure", () => {
    usage({ database: null });
    render(<DiskUseCard />);

    const row = rowOf(copy.rows.database);
    expect(within(row).getByText(copy.states.unread)).toBeInTheDocument();
    expect(barOf(row)).toBeNull();
    expect(within(row).queryByText("B")).not.toBeInTheDocument();
  });

  it("says leftovers were not checked while a download runs, and keeps them out of the scale", () => {
    usage({}, { leftovers: { sizeBytes: 0, fileCount: 0, waitingForDownloads: true } });
    render(<DiskUseCard />);

    const row = rowOf(copy.rows.leftovers);
    expect(within(row).getByText(copy.states.unchecked)).toBeInTheDocument();
    expect(barOf(row)).toBeNull();
    expect(barOf(rowOf(copy.rows.covers))?.style.width).toBe("100%");
  });

  it("shows a counting state, not a partial figure, while the covers are being counted", () => {
    usage({ covers: { sizeBytes: 5 * MIB, maxSizeBytes: GIB, ready: false } });
    render(<DiskUseCard />);

    const row = rowOf(copy.rows.covers);
    expect(within(row).getByText(copy.states.counting)).toBeInTheDocument();
    expect(barOf(row)).toBeNull();
  });

  it("links Held for review and Downloaded albums to their tabs", () => {
    usage();
    render(<DiskUseCard />);

    expect(screen.getByRole("link", { name: copy.rows.heldForReview })).toHaveAttribute(
      "href",
      "/settings/maintenance/review"
    );
    expect(screen.getByRole("link", { name: copy.rows.downloadedAlbums })).toHaveAttribute(
      "href",
      "/settings/maintenance/downloaded-albums"
    );
  });

  it("jumps to the card of a store when its name is pressed", async () => {
    usage();
    render(<DiskUseCard />);

    await userEvent.click(screen.getByRole("button", { name: copy.rows.covers }));

    expect(state.glow).toHaveBeenCalledWith("disk.covers");
  });

  it("shows the loading line while the usage loads", () => {
    state.usage = createLoadingQuery<DiskUsage>();
    render(<DiskUseCard />);

    expect(screen.getByText(copy.loading)).toBeInTheDocument();
  });

  it("shows the error line when the usage fails to load", () => {
    state.usage = createErrorQuery<DiskUsage>(new Error("boom"));
    render(<DiskUseCard />);

    expect(screen.getByText(copy.loadError)).toBeInTheDocument();
  });
});
