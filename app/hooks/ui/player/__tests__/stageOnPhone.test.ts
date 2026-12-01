import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { STAGE_WIDE_QUERY, TOUCH_SHORT_LANDSCAPE_QUERY } from "@components/Player/constants";
import { mockMatchMedia } from "@test/mocks";

const store = vi.hoisted(() => ({ openStage: vi.fn(), fullscreen: false }));

vi.mock("../store", () => ({
  actions: { openStage: store.openStage },
  getSnapshot: () => ({ fullscreen: store.fullscreen }),
}));

import { onPhoneLayout, revealStageOnPhone } from "../stageOnPhone";

const original = window.matchMedia;

function layout(matching: readonly string[]) {
  mockMatchMedia((query) => matching.includes(query));
}

beforeEach(() => {
  vi.clearAllMocks();
  store.fullscreen = false;
});

afterEach(() => {
  window.matchMedia = original;
});

describe("revealStageOnPhone", () => {
  it("opens the full screen player on a narrow screen", () => {
    layout([]);

    revealStageOnPhone();

    expect(store.openStage).toHaveBeenCalledTimes(1);
  });

  it("leaves a wide screen with its docked player", () => {
    layout([STAGE_WIDE_QUERY]);

    revealStageOnPhone();

    expect(store.openStage).not.toHaveBeenCalled();
  });

  it("opens it on a phone held sideways, which measures as wide", () => {
    layout([STAGE_WIDE_QUERY, TOUCH_SHORT_LANDSCAPE_QUERY]);

    revealStageOnPhone();

    expect(store.openStage).toHaveBeenCalledTimes(1);
  });

  it("leaves an open full screen player as it is, lyrics and panels included", () => {
    layout([]);
    store.fullscreen = true;

    revealStageOnPhone();

    expect(store.openStage).not.toHaveBeenCalled();
  });
});

describe("onPhoneLayout", () => {
  it("reads a browser without media queries as not a phone", () => {
    Object.defineProperty(window, "matchMedia", { writable: true, value: undefined });

    expect(onPhoneLayout()).toBe(false);
  });
});
