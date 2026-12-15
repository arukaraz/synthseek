import { getServerT } from "@modules/i18n/server";
import { describe, expect, it } from "vitest";

import { OFFLINE_PALETTE } from "../constants";
import { appleTouchIconPath, appManifestFor, escapeHtml, offlinePageHtml } from "../helpers";

describe("appManifestFor", () => {
  it("opens the app standalone from the root, with both icon purposes at each size", async () => {
    const manifest = appManifestFor(await getServerT("en"), "en");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(manifest.scope).toBe("/");
    expect(manifest.icons).toEqual(
      expect.arrayContaining([
        { src: "/icons/app-any-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icons/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ])
    );
    expect(manifest.icons).toHaveLength(4);
  });

  it("points every icon at the account's own icon when it has one", async () => {
    const base = "/api/v1/app-icon/0123456789abcdef01234567";
    const manifest = appManifestFor(await getServerT("en"), "en", base);
    expect(manifest.icons?.map((icon) => icon.src)).toEqual([
      `${base}/any-192.png`,
      `${base}/maskable-192.png`,
      `${base}/any-512.png`,
      `${base}/maskable-512.png`,
    ]);
    expect(appleTouchIconPath(base)).toBe(`${base}/apple-touch.png`);
    expect(appleTouchIconPath(null)).toBe("/icons/apple-touch-icon.png");
  });

  it("names the shortcuts and the description in the reader's language", async () => {
    const english = appManifestFor(await getServerT("en"), "en");
    const spanish = appManifestFor(await getServerT("es"), "es");
    expect(spanish.lang).toBe("es");
    expect(spanish.shortcuts?.map((shortcut) => shortcut.url)).toEqual(["/", "/library", "/search", "/requests"]);
    expect(spanish.shortcuts?.map((shortcut) => shortcut.name)).not.toEqual(
      english.shortcuts?.map((shortcut) => shortcut.name)
    );
    expect(spanish.description).not.toBe(english.description);
    expect(spanish.shortcuts?.every((shortcut) => !shortcut.name.includes("header."))).toBe(true);
    expect(spanish.shortcuts?.[1]?.icons?.[0]?.src).toBe("/icons/shortcut-library.png");
  });
});

describe("escapeHtml", () => {
  it("escapes the characters that would open markup or close an attribute", () => {
    expect(escapeHtml(`<b a="1">Tom & 'Jerry'</b>`)).toBe(
      "&lt;b a=&quot;1&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/b&gt;"
    );
  });
});

describe("offlinePageHtml", () => {
  it("is a page in the reader's language with a retry that reloads", async () => {
    const html = offlinePageHtml(await getServerT("fr"), "fr", OFFLINE_PALETTE);
    const french = await getServerT("fr");
    expect(html.startsWith('<!DOCTYPE html><html lang="fr">')).toBe(true);
    expect(html).toContain(escapeHtml(french("appShell:installedApp.offline.title")));
    expect(html).toContain('onclick="location.reload()"');
    expect(html).toContain(`background:${OFFLINE_PALETTE.background}`);
  });
});
