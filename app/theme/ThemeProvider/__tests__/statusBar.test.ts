import { afterEach, describe, expect, it } from "vitest";

import { applyStatusBarColor } from "../statusBar";

const DARK_SURFACE = "dark surface";
const LIGHT_SURFACE = "light surface";

function themeColors(): string[] {
  return Array.from(
    document.head.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
    (meta) => meta.content
  );
}

describe("applyStatusBarColor", () => {
  afterEach(() => {
    document.head.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
  });

  it("adds the theme color with the surface color", () => {
    applyStatusBarColor(document, () => DARK_SURFACE);
    expect(themeColors()).toEqual([DARK_SURFACE]);
  });

  it("updates the one it added when the theme changes, instead of adding another", () => {
    applyStatusBarColor(document, () => DARK_SURFACE);
    applyStatusBarColor(document, () => LIGHT_SURFACE);
    expect(themeColors()).toEqual([LIGHT_SURFACE]);
  });

  it("leaves the status bar alone when the surface color cannot be read", () => {
    applyStatusBarColor(document, () => DARK_SURFACE);
    applyStatusBarColor(document, () => null);
    expect(themeColors()).toEqual([DARK_SURFACE]);
  });
});
