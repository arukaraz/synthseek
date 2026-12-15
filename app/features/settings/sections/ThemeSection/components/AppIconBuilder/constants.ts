import type { AppIconShape } from "@theme/app-icon";

export const SHAPE_RADIUS: Readonly<Record<AppIconShape, string>> = {
  squircle: "30%",
  circle: "50%",
  square: "0",
  teardrop: "50% 50% 50% 14%",
  any: "0",
};

export const PREVIEW_SIZE = 300;
export const DEGREE_SIGN = "°";
export const DEFAULT_SECTION = "logo";
export const DEFAULT_SHAPE: AppIconShape = "squircle";
export const SECTION_DOM_PREFIX = "app-icon-section-";
