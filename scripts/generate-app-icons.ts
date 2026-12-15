import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Library, Menu, Search, Sparkles, type LucideIcon } from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

import {
  APP_ICON_PURPOSES,
  APP_ICON_SIZES,
  APP_SHORTCUTS,
  APPLE_TOUCH_ICON_SIZE,
  SHORTCUT_ICON_SIZE,
  STATIC_APPLE_TOUCH_ICON_PATH,
} from "../app/modules/pwa/constants";
import { appIconPath, shortcutIconPath } from "../app/modules/pwa/helpers";
import type { AppShortcutId } from "../app/modules/pwa/types";
import { appIconSvg, iconConfigOf, paintOf } from "../app/theme/app-icon";
import presets from "../app/theme/contract/presets.generated.json";
import { parseColor, toHex } from "../app/theme/custom/color";

const WEB_ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC_DIR = path.join(WEB_ROOT, "public");
const COLORS_FILE = path.join(WEB_ROOT, "app/modules/pwa/manifest-colors.generated.json");

const FALLBACK_PRESET = "dark";
const GLYPH_RATIO = 0.5;

const SHORTCUT_GLYPHS: Readonly<Record<AppShortcutId, LucideIcon>> = {
  discover: Sparkles,
  library: Library,
  search: Search,
  requests: Menu,
};

const ICON = iconConfigOf({
  meta: { name: "Fallback", scheme: "dark", startedFrom: FALLBACK_PRESET, follows: [] },
  files: {},
});

function srgbHexOfOklch(value: string): string {
  const color = parseColor(value);
  if (color === null) throw new Error(`Unreadable preset color: ${value}`);
  return toHex(color);
}

const GLYPH_COLOR = srgbHexOfOklch(presets[FALLBACK_PRESET]["--surface-fg"]);

function shortcutIconSvg(glyph: LucideIcon): string {
  const size = SHORTCUT_ICON_SIZE;
  const glyphSize = size * GLYPH_RATIO;
  const offset = (size - glyphSize) / 2;
  const markup = renderToStaticMarkup(
    createElement(glyph, { color: GLYPH_COLOR, size: glyphSize, strokeWidth: 2, x: offset, y: offset })
  );
  const stops = ["--background-color-1", "--background-color-2", "--background-color-3"]
    .map((name, index) => `<stop offset="${index / 2}" stop-color="${paintOf(ICON, name).hex}"/>`)
    .join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`,
    `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient></defs>`,
    `<rect width="${size}" height="${size}" fill="url(#bg)"/>${markup}</svg>`,
  ].join("");
}

async function writePng(publicPath: string, svg: string): Promise<void> {
  const target = path.join(PUBLIC_DIR, publicPath);
  mkdirSync(path.dirname(target), { recursive: true });
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(target);
  process.stdout.write(`${publicPath}\n`);
}

async function main(): Promise<void> {
  for (const size of APP_ICON_SIZES) {
    for (const purpose of APP_ICON_PURPOSES) {
      await writePng(appIconPath(purpose, size), appIconSvg(ICON, purpose, size));
    }
  }
  await writePng(STATIC_APPLE_TOUCH_ICON_PATH, appIconSvg(ICON, "maskable", APPLE_TOUCH_ICON_SIZE));
  for (const shortcut of APP_SHORTCUTS) {
    await writePng(shortcutIconPath(shortcut.id), shortcutIconSvg(SHORTCUT_GLYPHS[shortcut.id]));
  }
  const colors = {
    background: paintOf(ICON, "--background-color-2").hex,
    theme: srgbHexOfOklch(presets[FALLBACK_PRESET]["--surface-bg"]),
  };
  writeFileSync(COLORS_FILE, `${JSON.stringify(colors, null, 2)}\n`);
  process.stdout.write(`${path.relative(WEB_ROOT, COLORS_FILE)}\n`);
}

await main();
