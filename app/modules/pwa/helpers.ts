import {
  LOGO_BODY_PATH,
  LOGO_GRADIENT_TRANSFORM,
  LOGO_HEIGHT,
  LOGO_HOLE_PATHS,
  LOGO_VIEW_BOX,
} from "@components/ui/LogoIcon/constants";
import type { Locale } from "@locale/config";
import type { MetadataRoute } from "next";

import {
  APP_ICON_PURPOSES,
  APP_ICON_SIZES,
  APPLE_TOUCH_ICON_FILE,
  STATIC_APPLE_TOUCH_ICON_PATH,
  APP_NAME,
  APP_SCOPE,
  APP_SHORTCUTS,
  APP_START_URL,
  HTML_ESCAPES,
  ICONS_DIR,
  MANIFEST_COLORS,
  PNG_TYPE,
  SHORTCUT_ICON_SIZE,
} from "./constants";
import type { AppIconPurpose, AppShortcutId, LogoGradient, OfflinePalette, ServerT } from "./types";

export function appIconPath(purpose: AppIconPurpose, size: number, iconBase: string | null = null): string {
  return iconBase === null ? `${ICONS_DIR}/app-${purpose}-${size}.png` : `${iconBase}/${purpose}-${size}.png`;
}

export function appleTouchIconPath(iconBase: string | null): string {
  return iconBase === null ? STATIC_APPLE_TOUCH_ICON_PATH : `${iconBase}/${APPLE_TOUCH_ICON_FILE}.png`;
}

export function shortcutIconPath(id: AppShortcutId): string {
  return `${ICONS_DIR}/shortcut-${id}.png`;
}

export function appManifestFor(t: ServerT, locale: Locale, iconBase: string | null = null): MetadataRoute.Manifest {
  return {
    id: APP_START_URL,
    name: APP_NAME,
    short_name: APP_NAME,
    description: t("appShell:installedApp.description"),
    lang: locale,
    start_url: APP_START_URL,
    scope: APP_SCOPE,
    display: "standalone",
    background_color: MANIFEST_COLORS.background,
    theme_color: MANIFEST_COLORS.theme,
    icons: APP_ICON_SIZES.flatMap((size) =>
      APP_ICON_PURPOSES.map((purpose) => ({
        src: appIconPath(purpose, size, iconBase),
        sizes: `${size}x${size}`,
        type: PNG_TYPE,
        purpose,
      }))
    ),
    shortcuts: APP_SHORTCUTS.map((shortcut) => ({
      name: t(shortcut.labelKey),
      short_name: t(shortcut.labelKey),
      url: shortcut.url,
      icons: [
        {
          src: shortcutIconPath(shortcut.id),
          sizes: `${SHORTCUT_ICON_SIZE}x${SHORTCUT_ICON_SIZE}`,
          type: PNG_TYPE,
        },
      ],
    })),
  };
}

export function escapeHtml(text: string): string {
  return Array.from(text, (character) => HTML_ESCAPES[character] ?? character).join("");
}

export function logoSvg(gradient: LogoGradient, attributes = ""): string {
  const holes = LOGO_HOLE_PATHS.map((hole) => `<path fill="black" d="${hole}"/>`).join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEW_BOX}" ${attributes}>`,
    `<defs><linearGradient id="logo-gradient" x2="1" gradientUnits="userSpaceOnUse" gradientTransform="${LOGO_GRADIENT_TRANSFORM}">`,
    `<stop offset="0" stop-color="${gradient.start}"/><stop offset="1" stop-color="${gradient.end}"/></linearGradient>`,
    `<mask id="logo-mask"><path fill="white" d="${LOGO_BODY_PATH}"/>${holes}</mask></defs>`,
    `<rect x="0" y="0" width="156" height="${LOGO_HEIGHT}" fill="url(#logo-gradient)" mask="url(#logo-mask)"/>`,
    `</svg>`,
  ].join("");
}

export function offlinePageHtml(t: ServerT, locale: Locale, palette: OfflinePalette): string {
  const title = escapeHtml(t("appShell:installedApp.offline.title"));
  const body = escapeHtml(t("appShell:installedApp.offline.body"));
  const retry = escapeHtml(t("appShell:installedApp.offline.retry"));
  return [
    `<!DOCTYPE html><html lang="${locale}"><head><meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`,
    `<meta name="theme-color" content="${palette.background}">`,
    `<title>${escapeHtml(APP_NAME)}</title><style>`,
    `html,body{height:100%;margin:0}`,
    `body{display:flex;align-items:center;justify-content:center;background:${palette.background};color:${palette.foreground};font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}`,
    `main{max-width:360px;display:flex;flex-direction:column;align-items:center;gap:16px}`,
    `h1{font-size:20px;margin:0}p{margin:0;color:${palette.muted}}`,
    `button{font:inherit;color:inherit;background:${palette.button};border:0;border-radius:999px;padding:10px 24px;cursor:pointer}`,
    `</style></head><body><main>`,
    logoSvg({ start: palette.logoStart, end: palette.logoEnd }, `width="48" height="92" aria-hidden="true"`),
    `<h1>${title}</h1><p>${body}</p>`,
    `<button type="button" onclick="location.reload()">${retry}</button>`,
    `</main></body></html>`,
  ].join("");
}
