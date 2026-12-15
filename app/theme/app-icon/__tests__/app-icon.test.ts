// @vitest-environment node
import { THEME_PRESETS } from "@theme/contract";
import { describe, expect, it } from "vitest";

import { hex, presetDraft } from "../../custom/__tests__/fixtures";
import { setDeclaration } from "../../custom/declarations";
import { tokenPathOf } from "../../custom/draft";
import { declaredIcon, isValidIconValue } from "../config";
import { APP_ICON_FILE } from "../constants";
import {
  changedIconNames,
  iconConfigOf,
  iconSpots,
  isIconDirty,
  resetIconValue,
  setIconValue,
  unsavedIconNames,
} from "../draft";
import { appIconSvg } from "../svg";
import { APP_ICON_FIELDS } from "@theme/contract";

function field(name: string) {
  const found = APP_ICON_FIELDS.get(name);
  if (found === undefined) throw new Error(`no field ${name}`);
  return found;
}

describe("isValidIconValue", () => {
  it.each([
    ["--corner-radius", "30%", true],
    ["--corner-radius", "30", false],
    ["--corner-radius", "500%", false],
    ["--texture", "dots", true],
    ["--texture", "stars", false],
    ["--glass", "off", true],
    ["--glass", "no", false],
    ["--halo-1-color", "var(--color-accent-500)", true],
    ["--halo-1-color", "var(--not-a-token)", false],
    ["--halo-1-color", hex("ff000080"), true],
  ])("%s: %s is %s", (name, value, valid) => {
    expect(isValidIconValue(field(name), value)).toBe(valid);
  });
});

describe("the icon in a draft", () => {
  it("writes a value into app-icon.css and takes it back out on reset", () => {
    const saved = presetDraft();
    const draft = setIconValue(saved, "--glass", "off");
    expect(draft.files[APP_ICON_FILE]).toBe("@app-icon {\n  --glass: off;\n}\n");
    expect(iconConfigOf(draft)["--glass"]).toBe(false);
    expect([...changedIconNames(draft)]).toEqual(["--glass"]);
    expect([...unsavedIconNames(draft, saved)]).toEqual(["--glass"]);
    expect(isIconDirty(draft, saved)).toBe(true);
    const reset = resetIconValue(draft, "--glass");
    expect(iconConfigOf(reset)["--glass"]).toBe(true);
    expect(changedIconNames(reset).size).toBe(0);
  });

  it("follows the draft's own brand colors, not the preset's", () => {
    const draft = presetDraft();
    const brand = tokenPathOf("brand");
    const edited = {
      ...draft,
      files: { ...draft.files, [brand]: setDeclaration(draft.files[brand], "--color-secondary-500", hex("123456")) },
    };
    expect(iconConfigOf(edited)["--halo-1-color"]).toBe(hex("123456ff"));
    expect(iconConfigOf(draft)["--halo-1-color"]).not.toBe(hex("123456ff"));
  });

  it("paints without the files the server left out, as the server's icon does", () => {
    const draft = presetDraft();
    const brand = tokenPathOf("brand");
    const edited = setIconValue(
      {
        ...draft,
        files: { ...draft.files, [brand]: setDeclaration(draft.files[brand], "--color-secondary-500", hex("123456")) },
      },
      "--glass",
      "off"
    );
    const config = iconConfigOf(edited, [brand, APP_ICON_FILE]);
    expect(config["--halo-1-color"]).toBe(iconConfigOf(draft)["--halo-1-color"]);
    expect(config["--glass"]).toBe(true);
  });

  it("ignores a declaration it cannot use", () => {
    expect([...declaredIcon("@app-icon { --corner-radius: 30%; --logo-size: 900%; --nope: 1; }").keys()]).toEqual([
      "--corner-radius",
    ]);
  });

  it("keeps every spot inside the preview", () => {
    const draft = setIconValue(setIconValue(presetDraft(), "--halo-1-x", "0%"), "--halo-1-y", "100%");
    const halo = iconSpots(iconConfigOf(draft)).find((spot) => spot.id === "halo1");
    expect(halo).toEqual({ id: "halo1", x: 6, y: 94 });
  });
});

describe("appIconSvg", () => {
  it("clips the desktop icon to its corners and leaves the maskable one square", () => {
    const config = iconConfigOf(setIconValue(presetDraft(), "--corner-radius", "30%"));
    expect(appIconSvg(config, "any", 192)).toContain('<clipPath id="shape"><rect width="100" height="100" rx="30"/>');
    expect(appIconSvg(config, "maskable", 192)).not.toContain("clip-path");
  });

  it("starts every subpath of the logo at an absolute point", () => {
    const svg = appIconSvg(iconConfigOf(presetDraft()), "any", 192);
    const start = svg.indexOf(' d="') + 4;
    const outline = svg.slice(start, svg.indexOf('"', start));
    expect(outline.includes(" m")).toBe(false);
    expect(outline.split(" M").length).toBeGreaterThan(1);
  });

  it("draws each preset in its own colors", () => {
    const ocean = iconConfigOf(presetDraft("ocean"));
    const dark = iconConfigOf(presetDraft("dark"));
    expect(THEME_PRESETS.ocean["--surface-bg"]).not.toBe(THEME_PRESETS.dark["--surface-bg"]);
    expect(ocean["--background-color-3"]).not.toBe(dark["--background-color-3"]);
    expect(appIconSvg(ocean, "any", 192)).not.toBe(appIconSvg(dark, "any", 192));
  });
});
