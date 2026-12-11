import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { prepareDestination } from "next/dist/shared/lib/router/utils/prepare-destination";
import { describe, expect, it } from "vitest";

import { SETTINGS_PAGE_BY_ID, SETTINGS_TABS } from "@features/settings/constants";

import nextConfig from "../../next.config";

async function redirectTarget(pathname: string): Promise<string | null> {
  const rules = (await nextConfig.redirects?.()) ?? [];
  for (const rule of rules) {
    if (rule.has) continue;
    const params = getPathMatch(rule.source, { strict: true, removeUnnamedParams: true })(pathname);
    if (params) {
      return prepareDestination({ appendParamsToQuery: false, destination: rule.destination, params, query: {} })
        .newUrl;
    }
  }
  return null;
}

describe("the redirect of the old recycle bin tab", () => {
  const diskTab = SETTINGS_TABS.maintenance.find((tab) => tab.attentionKey === "disk");

  it("sends the old address to the Disk tab", async () => {
    expect(await redirectTarget("/settings/maintenance/recycle-bin")).toBe("/settings/maintenance/disk");
    expect(diskTab?.href).toBe("/settings/maintenance/disk");
  });

  it("does not redirect the new address", async () => {
    expect(await redirectTarget("/settings/maintenance/disk")).toBeNull();
  });
});

describe("the redirects of the Calendar settings section", () => {
  const [calendarTab, followingTab] = SETTINGS_TABS.releases;

  it("sends the old section address to the new one", async () => {
    expect(await redirectTarget("/settings/releases")).toBe(SETTINGS_PAGE_BY_ID.releases.href);
  });

  it("sends each old sub-route to its new address", async () => {
    expect(await redirectTarget("/settings/releases/calendar")).toBe(calendarTab.href);
    expect(await redirectTarget("/settings/releases/following")).toBe(followingTab.href);
  });

  it("keeps the new addresses where the section now lives", () => {
    expect(SETTINGS_PAGE_BY_ID.releases.href).toBe("/settings/calendar");
    expect(calendarTab.href).toBe("/settings/calendar/calendar");
    expect(followingTab.href).toBe("/settings/calendar/following");
  });

  it("does not redirect the new addresses", async () => {
    expect(await redirectTarget("/settings/calendar")).toBeNull();
    expect(await redirectTarget("/settings/calendar/calendar")).toBeNull();
    expect(await redirectTarget("/settings/calendar/following")).toBeNull();
  });
});
