import { describe, expect, it } from "vitest";
import type { ParseKeys } from "i18next";

import i18n from "@modules/i18n";

import { SETTINGS_PAGE_BY_ID } from "../../../constants";
import { SETTINGS_PALETTE_ACTIONS, SETTINGS_SEARCH_ENTRIES } from "../constants";
import { searchSettings } from "../helpers";

const t = i18n.getFixedT("en", "settings");

function isInsidePage(href: string, pageHref: string): boolean {
  const path = new URL(href, window.location.origin).pathname;
  return href.startsWith(pageHref) && (path === pageHref || path.startsWith(`${pageHref}/`));
}

function resolvesToCopy(key: ParseKeys<"settings">): boolean {
  const value = t(key, { returnObjects: true });
  return typeof value === "string" && value.length > 0 && value !== key;
}

const entryKeys = SETTINGS_SEARCH_ENTRIES.flatMap((entry) =>
  [entry.labelKey, entry.placeKey, entry.keywordsKey].filter((key) => key !== undefined)
);

describe("SETTINGS_SEARCH_ENTRIES", () => {
  it("is not empty", () => {
    expect(SETTINGS_SEARCH_ENTRIES.length).toBeGreaterThan(0);
  });

  it.each(entryKeys)("resolves %s to English copy", (key) => {
    expect(resolvesToCopy(key)).toBe(true);
  });

  it.each(SETTINGS_SEARCH_ENTRIES.map((entry) => [entry.labelKey, entry.page, entry.href] as const))(
    "places %s inside its page %s",
    (_label, page, href) => {
      expect(isInsidePage(href, SETTINGS_PAGE_BY_ID[page].href)).toBe(true);
    }
  );

  it.each([
    ["en", "updates"],
    ["es", "actualizaciones"],
    ["fr", "mises à jour"],
    ["de", "aktualisierung"],
  ])("still finds the changelog page in %s by searching for %s", (locale, query) => {
    const results = searchSettings(query, SETTINGS_SEARCH_ENTRIES, i18n.getFixedT(locale, "settings"), false);
    expect(results.some((result) => result.entry.page === "about")).toBe(true);
  });

  it.each(["en", "es", "fr", "de"])(
    "finds the database copies in %s by the label of the control that sets how many are kept",
    (locale) => {
      const localized = i18n.getFixedT(locale, "settings");
      const results = searchSettings(
        localized("maintenance.disk.database.keep.label"),
        SETTINGS_SEARCH_ENTRIES,
        localized,
        true
      );
      expect(results.some((result) => result.entry.anchor === "disk.databaseCopies")).toBe(true);
    }
  );

  it.each([
    ["en", "calendar"],
    ["es", "calendario"],
    ["fr", "calendrier"],
    ["de", "kalender"],
  ])("still finds the followed artists in %s by searching for %s", (locale, query) => {
    const results = searchSettings(query, SETTINGS_SEARCH_ENTRIES, i18n.getFixedT(locale, "settings"), false);
    expect(results.some((result) => result.entry.href === "/settings/calendar/following")).toBe(true);
  });

  it.each([
    ["en", "concerts"],
    ["es", "conciertos"],
    ["fr", "tournée"],
    ["de", "konzerte"],
  ])("finds where the city of the shows is set in %s by searching for %s", (locale, query) => {
    const results = searchSettings(query, SETTINGS_SEARCH_ENTRIES, i18n.getFixedT(locale, "settings"), false);
    expect(results.map((result) => `${result.entry.href}#${result.entry.anchor}`)).toContain(
      "/settings/calendar/calendar#shows-near-you"
    );
  });

  it.each([
    ["en", "appearance"],
    ["es", "apariencia"],
    ["fr", "apparence"],
    ["de", "darstellung"],
  ])("still finds the theme and the board in %s by searching for %s", (locale, query) => {
    const results = searchSettings(query, SETTINGS_SEARCH_ENTRIES, i18n.getFixedT(locale, "settings"), false);
    const found = results.map((result) => result.entry.href);
    expect(found).toContain("/settings/customization/theme");
    expect(found).toContain("/settings/customization/board");
  });

  it.each([
    ["Disk", "disk"],
    ["Recycle bin", "recycle"],
    ["Retention period", "retention"],
  ])("lands %s on Maintenance, Disk when searching for %s", (label, query) => {
    const results = searchSettings(query, SETTINGS_SEARCH_ENTRIES, t, true);
    const found = results.find((result) => result.label === label);
    expect(found?.entry.href).toBe("/settings/maintenance/disk");
    expect(found?.place).toBe("Maintenance › Disk");
  });

  it.each([
    ["Catalog data", "catalog", "disk.catalog"],
    ["Left in the downloads folder", "leftover", "disk.leftovers"],
    ["Empty folders", "empty folders", "disk.emptyFolders"],
    ["Copies kept before updates", "copies kept", "disk.databaseCopies"],
    ["Copies kept before updates", "how many", "disk.databaseCopies"],
  ])("lands %s on its card in Maintenance, Disk when searching for %s", (label, query, anchor) => {
    const results = searchSettings(query, SETTINGS_SEARCH_ENTRIES, t, true);
    const found = results.find((result) => result.label === label);
    expect(found?.entry.href).toBe("/settings/maintenance/disk");
    expect(found?.entry.anchor).toBe(anchor);
    expect(found?.place).toBe("Maintenance › Disk");
  });

  it.each([
    ["Logs", "logs", "log-viewer"],
    ["Export all logs", "export all", "log-export"],
    ["Logging level", "verbosity", "log-level"],
    ["Keep logs up to", "rotation", "log-limit"],
  ])("lands %s on its card in System, Logs when searching for %s", (label, query, anchor) => {
    const results = searchSettings(query, SETTINGS_SEARCH_ENTRIES, t, true);
    const found = results.find((result) => result.label === label);
    expect(found?.entry.href).toBe("/settings/system/logs");
    expect(found?.entry.anchor).toBe(anchor);
    expect(found?.place).toBe("System › Logs");
  });

  it("leaves no search entry on the retired Level card", () => {
    const keys = SETTINGS_SEARCH_ENTRIES.map((entry) => entry.labelKey);
    expect(keys).not.toContain("logs.level.title");
  });

  it("points the empty recycle bin action at the Disk tab", () => {
    const action = SETTINGS_PALETTE_ACTIONS.find((candidate) => candidate.id === "emptyRecycleBin");
    expect(action?.href).toBe("/settings/maintenance/disk");
  });

  it("leaves no search entry on the retired recycle bin address", () => {
    const hrefs = [...SETTINGS_SEARCH_ENTRIES, ...SETTINGS_PALETTE_ACTIONS].map((entry) => entry.href);
    expect(hrefs.filter((href) => href.includes("recycle-bin"))).toEqual([]);
  });

  it("never repeats the same label at the same destination", () => {
    const destinations = SETTINGS_SEARCH_ENTRIES.map(
      (entry) => `${entry.href}#${entry.anchor ?? ""}:${entry.labelKey}`
    );
    expect(new Set(destinations).size).toBe(destinations.length);
  });
});

describe("SETTINGS_PALETTE_ACTIONS", () => {
  it.each(SETTINGS_PALETTE_ACTIONS.map((action) => [action.id, action.labelKey] as const))(
    "resolves the label of %s",
    (_id, key) => {
      expect(resolvesToCopy(key)).toBe(true);
    }
  );

  it.each(SETTINGS_PALETTE_ACTIONS.map((action) => [action.id, action.page, action.href] as const))(
    "points %s inside its page %s",
    (_id, page, href) => {
      expect(isInsidePage(href, SETTINGS_PAGE_BY_ID[page].href)).toBe(true);
    }
  );
});
