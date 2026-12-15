import type { getServerT } from "@locale/server";

import type { APP_ICON_PURPOSES, APP_SHORTCUTS, OFFLINE_PALETTE } from "./constants";

export type ServerT = Awaited<ReturnType<typeof getServerT>>;

export type AppIconPurpose = (typeof APP_ICON_PURPOSES)[number];

export type AppShortcutId = (typeof APP_SHORTCUTS)[number]["id"];

export type OfflinePalette = { readonly [Key in keyof typeof OFFLINE_PALETTE]: string };

export interface LogoGradient {
  start: string;
  end: string;
}
