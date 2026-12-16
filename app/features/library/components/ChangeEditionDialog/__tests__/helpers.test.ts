import { describe, expect, it } from "vitest";

import type { AlbumEditionOption } from "@hooks/api/queries/library/types";

import { canUseEdition, currentEdition, filesOffEdition, pickedEdition } from "../helpers";

function option(overrides: Partial<AlbumEditionOption>): AlbumEditionOption {
  return {
    externalId: "e13",
    name: "A Girl Like Me",
    releaseDate: "2006-04-04",
    tracks: 13,
    explicit: false,
    current: false,
    fits: 3,
    files: [],
    ...overrides,
  };
}

const CURRENT = option({ externalId: "e14", tracks: 14, current: true });
const OTHER = option({
  externalId: "e13",
  files: [
    { trackId: "t1", title: "SOS", fileName: "01 SOS.flac", placedAs: "SOS" },
    { trackId: "t2", title: "Pon de Replay (Full Phatt Remix)", fileName: "14 Remix.flac", placedAs: null },
  ],
});

describe("currentEdition", () => {
  it("finds the edition the files are on now", () => {
    expect(currentEdition([OTHER, CURRENT])).toBe(CURRENT);
  });

  it("gives nothing when no edition is marked", () => {
    expect(currentEdition([OTHER])).toBeNull();
  });
});

describe("pickedEdition", () => {
  it("follows the pick", () => {
    expect(pickedEdition([CURRENT, OTHER], "e13")).toBe(OTHER);
  });

  it("starts on the current edition before anything is picked", () => {
    expect(pickedEdition([CURRENT, OTHER], null)).toBe(CURRENT);
  });

  it("falls back to the current edition when the pick is gone from the list", () => {
    expect(pickedEdition([CURRENT, OTHER], "e99")).toBe(CURRENT);
  });
});

describe("filesOffEdition", () => {
  it("counts the files that have no song on the edition", () => {
    expect(filesOffEdition(OTHER)).toBe(1);
    expect(filesOffEdition(CURRENT)).toBe(0);
  });
});

describe("canUseEdition", () => {
  it("is off for the current edition, for nothing picked and while saving", () => {
    expect(canUseEdition(CURRENT, false)).toBe(false);
    expect(canUseEdition(null, false)).toBe(false);
    expect(canUseEdition(OTHER, true)).toBe(false);
  });

  it("is on for another edition", () => {
    expect(canUseEdition(OTHER, false)).toBe(true);
  });
});
