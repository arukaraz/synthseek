import { describe, expect, it } from "vitest";

import {
  copiesToRemove,
  coversBytesToRemove,
  diskUseDetailParams,
  diskUseGroups,
  diskUseScale,
  formatCoversLimit,
  gigabytesToMebibytes,
  leftoverParts,
  mebibytesToGigabytes,
} from "../helpers";
import type { DiskUsage } from "../types";

const MIB = 1024 * 1024;
const GIB = 1024 * MIB;

function usage(
  over: { data?: Partial<DiskUsage["dataFolder"]>; downloads?: Partial<DiskUsage["downloadsFolder"]> } = {}
): DiskUsage {
  return {
    dataFolder: {
      covers: { sizeBytes: 512 * MIB, maxSizeBytes: GIB, ready: true },
      recycleBin: { sizeBytes: 300 * MIB, fileCount: 44 },
      heldForReview: { sizeBytes: 100 * MIB, fileCount: 8 },
      database: { sizeBytes: 70 * MIB },
      unfinishedUploads: { sizeBytes: 60 * MIB, batchCount: 6 },
      ...over.data,
    },
    downloadsFolder: {
      leftovers: { sizeBytes: 2 * GIB, fileCount: 108, waitingForDownloads: false },
      downloadedAlbums: { sizeBytes: 0, albumCount: 0 },
      ...over.downloads,
    },
  };
}

describe("covers limit conversion", () => {
  it("turns mebibytes into gigabytes", () => {
    expect(mebibytesToGigabytes(1024)).toBe(1);
    expect(mebibytesToGigabytes(256)).toBe(0.25);
    expect(mebibytesToGigabytes(1280)).toBe(1.25);
  });

  it("turns gigabytes into whole mebibytes", () => {
    expect(gigabytesToMebibytes(1)).toBe(1024);
    expect(gigabytesToMebibytes(0.25)).toBe(256);
    expect(gigabytesToMebibytes(1.25)).toBe(1280);
    expect(gigabytesToMebibytes(0.3)).toBe(307);
  });

  it("round trips every quarter step", () => {
    for (let quarter = 1; quarter <= 40; quarter += 1) {
      const gigabytes = quarter * 0.25;
      expect(mebibytesToGigabytes(gigabytesToMebibytes(gigabytes))).toBe(gigabytes);
    }
  });
});

describe("formatCoversLimit", () => {
  it("names the limit in gigabytes without a trailing zero", () => {
    expect(formatCoversLimit(GIB)).toBe("1 GB");
    expect(formatCoversLimit(256 * MIB)).toBe("0.25 GB");
    expect(formatCoversLimit(1.5 * GIB)).toBe("1.5 GB");
  });
});

describe("coversBytesToRemove", () => {
  it("is what the trim removes, down to the share of the new limit the server trims to, when the size passes the draft", () => {
    expect(coversBytesToRemove(0.5, 1024, 800 * MIB, 0.9)).toBe(800 * MIB - Math.floor(512 * MIB * 0.9));
  });

  it("announces more than the part above the draft, by the tenth of the new limit the trim also frees", () => {
    const aboveTheDraft = 700 * MIB - 256 * MIB;

    expect(coversBytesToRemove(0.25, 1024, 700 * MIB, 0.9) - aboveTheDraft).toBe(
      256 * MIB - Math.floor(256 * MIB * 0.9)
    );
  });

  it("is zero when the draft still holds everything, even above the share a trim goes down to", () => {
    expect(coversBytesToRemove(0.75, 1024, 500 * MIB, 0.9)).toBe(0);
    expect(coversBytesToRemove(0.5, 1024, 500 * MIB, 0.9)).toBe(0);
    expect(coversBytesToRemove(0.5, 1024, 512 * MIB, 0.9)).toBe(0);
  });

  it("is zero when the draft does not lower the saved limit", () => {
    expect(coversBytesToRemove(1, 1024, 2 * GIB, 0.9)).toBe(0);
    expect(coversBytesToRemove(2, 1024, 2 * GIB, 0.9)).toBe(0);
  });
});

describe("copiesToRemove", () => {
  it("is how many copies on disk pass the number to keep", () => {
    expect(copiesToRemove(4, 7, 1)).toBe(3);
    expect(copiesToRemove(1, 10, 1)).toBe(9);
  });

  it("is zero when the number to keep holds every copy on disk", () => {
    expect(copiesToRemove(4, 4, 1)).toBe(0);
    expect(copiesToRemove(10, 2, 1)).toBe(0);
    expect(copiesToRemove(5, 0, 1)).toBe(0);
  });

  it("counts a number under the fewest the server keeps as that fewest, since saving never goes below it", () => {
    expect(copiesToRemove(0, 9, 1)).toBe(8);
    expect(copiesToRemove(-3, 9, 2)).toBe(7);
  });

  it("counts whole copies while a fraction is typed", () => {
    expect(copiesToRemove(2.5, 9, 1)).toBe(7);
  });
});

describe("diskUseGroups", () => {
  it("lists the data folder rows, then the downloads folder rows, in the demo order", () => {
    const groups = diskUseGroups(usage());

    expect(groups.data.map((row) => row.key)).toEqual([
      "covers",
      "recycleBin",
      "heldForReview",
      "database",
      "unfinishedUploads",
    ]);
    expect(groups.downloads.map((row) => row.key)).toEqual(["leftovers", "downloadedAlbums"]);
  });

  it("flags covers over their limit and keeps the limit in the detail", () => {
    const over = diskUseGroups(usage({ data: { covers: { sizeBytes: 2 * GIB, maxSizeBytes: GIB, ready: true } } }));
    const under = diskUseGroups(usage());

    expect(over.data[0].detail).toEqual({ kind: "overLimit", maxSizeBytes: GIB });
    expect(under.data[0].detail).toEqual({ kind: "limit", maxSizeBytes: GIB });
  });

  it("does not call covers over a limit they exactly fill", () => {
    const groups = diskUseGroups(usage({ data: { covers: { sizeBytes: GIB, maxSizeBytes: GIB, ready: true } } }));

    expect(groups.data[0].detail?.kind).toBe("limit");
  });

  it("marks a store that could not be read", () => {
    const groups = diskUseGroups(usage({ data: { database: null } }));

    expect(groups.data[3]).toMatchObject({ key: "database", state: "unread", sizeBytes: 0, detail: null });
  });

  it("marks covers still being counted", () => {
    const groups = diskUseGroups(usage({ data: { covers: { sizeBytes: 5, maxSizeBytes: GIB, ready: false } } }));

    expect(groups.data[0]).toMatchObject({ state: "counting", sizeBytes: 0, detail: null });
  });

  it("marks leftovers as not checked while a download runs, whatever figures came with it", () => {
    const groups = diskUseGroups(
      usage({ downloads: { leftovers: { sizeBytes: 0, fileCount: 0, waitingForDownloads: true } } })
    );

    expect(groups.downloads[0]).toMatchObject({ key: "leftovers", state: "unchecked", sizeBytes: 0, detail: null });
  });

  it("points Held for review and Downloaded albums at their tabs and the rest at a card", () => {
    const groups = diskUseGroups(usage());

    expect(groups.data[2].target).toEqual({ kind: "link", href: "/settings/maintenance/review" });
    expect(groups.downloads[1].target).toEqual({ kind: "link", href: "/settings/maintenance/downloaded-albums" });
    expect(groups.data[0].target).toEqual({ kind: "jump", anchor: "disk.covers" });
    expect(groups.data[1].target).toEqual({ kind: "jump", anchor: "disk.recycleBin" });
  });

  it("carries the counts each row shows", () => {
    const groups = diskUseGroups(usage({ downloads: { downloadedAlbums: { sizeBytes: GIB, albumCount: 3 } } }));

    expect(groups.data[1].detail).toEqual({ kind: "files", count: 44 });
    expect(groups.data[4].detail).toEqual({ kind: "batches", count: 6 });
    expect(groups.downloads[1].detail).toEqual({ kind: "albums", count: 3 });
  });
});

describe("diskUseScale", () => {
  it("is the largest measured row of the whole card, across both groups", () => {
    expect(diskUseScale(diskUseGroups(usage()))).toBe(2 * GIB);
  });

  it("leaves out a row that was not measured", () => {
    const groups = diskUseGroups(
      usage({ downloads: { leftovers: { sizeBytes: 9 * GIB, fileCount: 1, waitingForDownloads: true } } })
    );

    expect(diskUseScale(groups)).toBe(512 * MIB);
  });

  it("never reaches zero, so an all-empty card does not divide by it", () => {
    const empty = diskUseGroups(
      usage({
        data: {
          covers: { sizeBytes: 0, maxSizeBytes: GIB, ready: true },
          recycleBin: null,
          heldForReview: null,
          database: null,
          unfinishedUploads: null,
        },
        downloads: { leftovers: null, downloadedAlbums: null },
      })
    );

    expect(diskUseScale(empty)).toBe(1);
  });
});

describe("leftoverParts", () => {
  it("splits a path into its file name and the folder that holds it", () => {
    expect(leftoverParts("Artist/Album/04 - Track.flac")).toEqual({ name: "04 - Track.flac", folder: "Artist/Album/" });
  });

  it("gives no folder to a file at the top of the downloads folder", () => {
    expect(leftoverParts("Live set.mkv")).toEqual({ name: "Live set.mkv", folder: "" });
  });
});

describe("diskUseDetailParams", () => {
  it("gives a size for the limit details and a count for the others", () => {
    expect(diskUseDetailParams({ kind: "limit", maxSizeBytes: GIB })).toEqual({ size: "1 GB" });
    expect(diskUseDetailParams({ kind: "files", count: 4 })).toEqual({ count: 4 });
  });
});
