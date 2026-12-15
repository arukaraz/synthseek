import presets from "@theme/contract/presets.generated.json";

import manifestColors from "./manifest-colors.generated.json";

export const APP_NAME = "Synthseek";
export const APP_START_URL = "/";
export const APP_SCOPE = "/";
export const MANIFEST_PATH = "/manifest.webmanifest";
export const MANIFEST_CONTENT_TYPE = "application/manifest+json";
export const SERVICE_WORKER_PATH = "/sw.js";
export const OFFLINE_PATH = "/offline";
export const OFFLINE_CONTENT_TYPE = "text/html; charset=utf-8";
export const NO_STORE = "no-store";

export const ICONS_DIR = "/icons";
export const APP_ICON_SIZES = [192, 512] as const;
export const APP_ICON_PURPOSES = ["any", "maskable"] as const;
export const APPLE_TOUCH_ICON_SIZE = 180;
export const APPLE_TOUCH_ICON_PATH = `${ICONS_DIR}/apple-touch-icon.png`;
export const SHORTCUT_ICON_SIZE = 96;
export const PNG_TYPE = "image/png";

export const APP_SHORTCUTS = [
  { id: "discover", url: "/", labelKey: "components:header.discover" },
  { id: "library", url: "/library", labelKey: "components:header.library" },
  { id: "search", url: "/search", labelKey: "components:header.search" },
  { id: "requests", url: "/requests", labelKey: "components:header.requests" },
] as const;

export const MANIFEST_COLORS = manifestColors;

export const OFFLINE_PALETTE = {
  background: presets.dark["--surface-bg"],
  foreground: presets.dark["--surface-fg"],
  muted: presets.dark["--surface-fg-muted"],
  logoStart: presets.dark["--color-secondary-500"],
  logoEnd: presets.dark["--color-accent-500"],
  button: presets.dark["--color-primary-500"],
} as const;

export const HTML_ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
