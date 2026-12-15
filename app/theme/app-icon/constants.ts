import { LOGO_HEIGHT, LOGO_WIDTH } from "@components/ui/LogoIcon/constants";
import { toHex } from "@theme/custom/color";

import type { AppIconSection, AppIconShape } from "./types";

export { APP_ICON_FILE } from "@theme/custom/constants";
export const APP_ICON_BLOCK = "@app-icon";
export const APP_ICON_SECTION = "app-icon";
export const SWITCH_ON = "on";
export const SWITCH_OFF = "off";
export const ICON_WHITE = toHex({ l: 1, c: 0, h: 0, alpha: 1 });
export const ICON_BLACK = toHex({ l: 0, c: 0, h: 0, alpha: 1 });
const OPAQUE_SUFFIX = "ff";
export const FALLBACK_COLOR = `${ICON_BLACK}${OPAQUE_SUFFIX}`;
export const MAX_REFERENCE_DEPTH = 8;

export const ICON_VIEW = 100;
export const ICON_LOGO_WIDTH = LOGO_WIDTH;
export const ICON_LOGO_HEIGHT = LOGO_HEIGHT;
export const GLASS_FADE = 0.45;
export const GLASS_LINE_HEIGHT = 0.8;
export const DOT_RADIUS = 0.16;
export const LINE_WIDTH = 0.12;
export const GRID_WIDTH = 0.08;
export const BLUR_PER_RADIUS = 0.5;
export const SPOT_MIN = 6;
export const SPOT_MAX = 94;

export const APP_ICON_SHAPES: readonly AppIconShape[] = ["squircle", "circle", "square", "teardrop", "any"];

export const APP_ICON_SECTIONS: readonly AppIconSection[] = [
  {
    id: "background",
    groups: [
      {
        id: null,
        fields: [
          "--background",
          "--background-color-1",
          "--background-color-2",
          "--background-color-3",
          "--background-angle",
          "--background-x",
          "--background-y",
        ],
      },
      { id: "texture", fields: ["--texture", "--texture-color", "--texture-opacity", "--texture-density"] },
    ],
  },
  {
    id: "halo1",
    groups: [
      {
        id: null,
        fields: ["--halo-1", "--halo-1-color", "--halo-1-x", "--halo-1-y", "--halo-1-size", "--halo-1-strength"],
      },
    ],
  },
  {
    id: "halo2",
    groups: [
      {
        id: null,
        fields: ["--halo-2", "--halo-2-color", "--halo-2-x", "--halo-2-y", "--halo-2-size", "--halo-2-strength"],
      },
    ],
  },
  { id: "glass", groups: [{ id: null, fields: ["--glass", "--glass-strength", "--glass-line"] }] },
  {
    id: "ring",
    groups: [{ id: null, fields: ["--ring", "--ring-color", "--ring-width", "--ring-inset", "--ring-opacity"] }],
  },
  {
    id: "logo",
    groups: [
      {
        id: null,
        fields: [
          "--logo-fill",
          "--logo-color-1",
          "--logo-color-2",
          "--logo-angle",
          "--logo-size",
          "--logo-x",
          "--logo-y",
          "--logo-rotate",
          "--logo-opacity",
        ],
      },
      {
        id: "shadow",
        fields: ["--shadow", "--shadow-color", "--shadow-blur", "--shadow-x", "--shadow-y", "--shadow-opacity"],
      },
      { id: "glow", fields: ["--glow", "--glow-color", "--glow-blur", "--glow-opacity"] },
      { id: "stroke", fields: ["--stroke", "--stroke-color", "--stroke-width"] },
    ],
  },
  { id: "corners", groups: [{ id: null, fields: ["--corner-radius"] }] },
];

export const APP_ICON_OFF_WHEN: Readonly<Record<string, { field: string; values: readonly string[] }>> = {
  "--background-color-2": { field: "--background", values: ["solid"] },
  "--background-color-3": { field: "--background", values: ["solid"] },
  "--background-angle": { field: "--background", values: ["solid", "radial"] },
  "--background-x": { field: "--background", values: ["solid", "linear"] },
  "--background-y": { field: "--background", values: ["solid", "linear"] },
  "--texture-color": { field: "--texture", values: ["none"] },
  "--texture-opacity": { field: "--texture", values: ["none"] },
  "--texture-density": { field: "--texture", values: ["none"] },
  "--logo-color-2": { field: "--logo-fill", values: ["solid"] },
  "--logo-angle": { field: "--logo-fill", values: ["solid"] },
};
