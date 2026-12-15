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
import { appIconPath, logoSvg, shortcutIconPath } from "../app/modules/pwa/helpers";
import type { AppIconPurpose, AppShortcutId } from "../app/modules/pwa/types";
import presets from "../app/theme/contract/presets.generated.json";
import { parseColor, toHex } from "../app/theme/custom/color";

const WEB_ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC_DIR = path.join(WEB_ROOT, "public");
const COLORS_FILE = path.join(WEB_ROOT, "app/modules/pwa/manifest-colors.generated.json");

const BACKGROUND_START = "#364a75";
const BACKGROUND_END = "#443f7a";
const DOT_OPACITY = 0.07;
const DOTS_PER_SIDE = 16;
const ANY_CORNER_RATIO = 0.22;
const LOGO_HEIGHT_RATIO: Readonly<Record<AppIconPurpose | "touch", number>> = { any: 0.7, maskable: 0.6, touch: 0.7 };
const GLYPH_RATIO = 0.5;

const SHORTCUT_GLYPHS: Readonly<Record<AppShortcutId, LucideIcon>> = {
  discover: Sparkles,
  library: Library,
  search: Search,
  requests: Menu,
};

function srgbHexOfOklch(value: string): string {
  const color = parseColor(value);
  if (color === null) throw new Error(`Unreadable preset color: ${value}`);
  return toHex(color);
}

function averageHex(first: string, second: string): string {
  const channel = (hex: string, index: number) => Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
  return `#${[0, 1, 2]
    .map((index) =>
      Math.round((channel(first, index) + channel(second, index)) / 2)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

const LOGO_GRADIENT = {
  start: srgbHexOfOklch(presets.dark["--color-secondary-500"]),
  end: srgbHexOfOklch(presets.dark["--color-accent-500"]),
};
const GLYPH_COLOR = srgbHexOfOklch(presets.dark["--surface-fg"]);

function backgroundSvg(size: number, corner: number): string {
  const gap = size / DOTS_PER_SIDE;
  return [
    `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">`,
    `<stop offset="0" stop-color="${BACKGROUND_START}"/><stop offset="1" stop-color="${BACKGROUND_END}"/></linearGradient>`,
    `<pattern id="dots" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse">`,
    `<circle cx="${gap / 2}" cy="${gap / 2}" r="${gap / 10}" fill="white" fill-opacity="${DOT_OPACITY}"/></pattern>`,
    `<clipPath id="shape"><rect width="${size}" height="${size}" rx="${corner}"/></clipPath></defs>`,
    `<g clip-path="url(#shape)"><rect width="${size}" height="${size}" fill="url(#bg)"/>`,
    `<rect width="${size}" height="${size}" fill="url(#dots)"/></g>`,
  ].join("");
}

function appIconSvg(size: number, logoRatio: number, corner: number): string {
  const height = size * logoRatio;
  const width = height * (156 / 300);
  const logo = logoSvg(
    LOGO_GRADIENT,
    `x="${(size - width) / 2}" y="${(size - height) / 2}" width="${width}" height="${height}"`
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${backgroundSvg(size, corner)}${logo}</svg>`;
}

function shortcutIconSvg(glyph: LucideIcon): string {
  const size = SHORTCUT_ICON_SIZE;
  const glyphSize = size * GLYPH_RATIO;
  const offset = (size - glyphSize) / 2;
  const markup = renderToStaticMarkup(
    createElement(glyph, { color: GLYPH_COLOR, size: glyphSize, strokeWidth: 2, x: offset, y: offset })
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${backgroundSvg(size, 0)}${markup}</svg>`;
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
      const corner = purpose === "any" ? size * ANY_CORNER_RATIO : 0;
      await writePng(appIconPath(purpose, size), appIconSvg(size, LOGO_HEIGHT_RATIO[purpose], corner));
    }
  }
  await writePng(STATIC_APPLE_TOUCH_ICON_PATH, appIconSvg(APPLE_TOUCH_ICON_SIZE, LOGO_HEIGHT_RATIO.touch, 0));
  for (const shortcut of APP_SHORTCUTS) {
    await writePng(shortcutIconPath(shortcut.id), shortcutIconSvg(SHORTCUT_GLYPHS[shortcut.id]));
  }
  const colors = {
    background: averageHex(BACKGROUND_START, BACKGROUND_END),
    theme: srgbHexOfOklch(presets.dark["--surface-bg"]),
  };
  writeFileSync(COLORS_FILE, `${JSON.stringify(colors, null, 2)}\n`);
  process.stdout.write(`${path.relative(WEB_ROOT, COLORS_FILE)}\n`);
}

await main();
