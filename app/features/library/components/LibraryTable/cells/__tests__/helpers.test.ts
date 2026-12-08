import { describe, expect, it } from "vitest";

import { RequestStatus } from "@api/__generated__/types";

import { canSearchBetterQuality, needsCatalogMatchFirst, trackQueueAction } from "../helpers";

describe("trackQueueAction", () => {
  it("offers nothing for a track that cannot play", () => {
    expect(trackQueueAction(false, "absent")).toBeNull();
    expect(trackQueueAction(false, "upcoming")).toBeNull();
  });

  it("adds a track the queue lacks and removes one that is waiting in it", () => {
    expect(trackQueueAction(true, "absent")).toBe("add");
    expect(trackQueueAction(true, "upcoming")).toBe("remove");
  });

  it("offers nothing for the track on the player", () => {
    expect(trackQueueAction(true, "playing")).toBeNull();
    expect(trackQueueAction(true, "paused")).toBeNull();
  });
});

describe("canSearchBetterQuality", () => {
  it("allows a finished catalog song", () => {
    expect(canSearchBetterQuality({ status: RequestStatus.enum.complete, local: false })).toBe(true);
  });

  it("refuses a finished song the catalog does not know", () => {
    expect(canSearchBetterQuality({ status: RequestStatus.enum.complete, local: true })).toBe(false);
  });

  it("refuses a song that is not finished, local or not", () => {
    expect(canSearchBetterQuality({ status: RequestStatus.enum.failed, local: false })).toBe(false);
    expect(canSearchBetterQuality({ status: RequestStatus.enum.downloading, local: true })).toBe(false);
  });
});

describe("needsCatalogMatchFirst", () => {
  it("holds only for a finished song the catalog does not know", () => {
    expect(needsCatalogMatchFirst({ status: RequestStatus.enum.complete, local: true })).toBe(true);
    expect(needsCatalogMatchFirst({ status: RequestStatus.enum.complete, local: false })).toBe(false);
    expect(needsCatalogMatchFirst({ status: RequestStatus.enum.downloading, local: true })).toBe(false);
  });
});
