import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

import i18n from "@modules/i18n";

const state = vi.hoisted(() => ({
  isAdmin: true,
  serverPreset: false,
  pathname: "/settings/maintenance/review",
  countsEnabled: vi.fn(),
  counts: {
    review: 2,
    duplicates: 0,
    disk: 0,
    quarantine: 12,
    systemStatus: 1,
    downloadedAlbums: 5,
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    prefetch: _prefetch,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    prefetch?: boolean;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: state.isAdmin, isLoading: false, currentUser: null }),
}));

vi.mock("@hooks/api/queries/useMaintenanceCounts", () => ({
  useMaintenanceCounts: (enabled: boolean) => {
    state.countsEnabled(enabled);
    return { data: enabled ? state.counts : undefined };
  },
}));

vi.mock("../../../hooks/usePresetAttention", () => ({
  usePresetAttention: () => ({ own: false, server: state.serverPreset, members: false }),
}));

import { SETTINGS_PAGE_BY_ID, SETTINGS_TABS } from "../../../constants";
import { SettingsTabbedPage } from "../SettingsTabbedPage";

const t = i18n.getFixedT("en", "settings");

function tabs(title: string) {
  return within(screen.getByRole("navigation", { name: title })).getAllByRole("link");
}

beforeEach(() => {
  state.counts.disk = 0;
  state.isAdmin = true;
  state.serverPreset = false;
  state.pathname = "/settings/maintenance/review";
  state.countsEnabled.mockReset();
});

describe("SettingsTabbedPage", () => {
  it("renders the page title, every tab and the page content", () => {
    render(
      <SettingsTabbedPage pageId="library">
        <p>tab body</p>
      </SettingsTabbedPage>
    );
    const title = t(SETTINGS_PAGE_BY_ID.library.labelKey);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    const links = tabs(title);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(SETTINGS_TABS.library.map((tab) => tab.href));
    expect(links.map((link) => link.textContent)).toEqual(SETTINGS_TABS.library.map((tab) => t(tab.labelKey)));
    expect(screen.getByText("tab body")).toBeInTheDocument();
  });

  it("orders the library tabs Sources, Paths & rules, Scan, Editions", () => {
    state.pathname = "/settings/library/sources";
    render(<SettingsTabbedPage pageId="library">{null}</SettingsTabbedPage>);
    const links = tabs("Library");
    expect(links.map((link) => link.textContent)).toEqual(["Sources", "Paths & rules", "Scan", "Editions"]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/settings/library/sources",
      "/settings/library/paths",
      "/settings/library/scan",
      "/settings/library/editions",
    ]);
  });

  it("gives Download a Sources tab and an Engine tab", () => {
    state.pathname = "/settings/download/engine";
    render(<SettingsTabbedPage pageId="download">{null}</SettingsTabbedPage>);
    expect(screen.getByRole("heading", { level: 1, name: "Download" })).toBeInTheDocument();
    const links = tabs("Download");
    expect(links.map((link) => link.textContent)).toEqual(["Sources", "Engine"]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/settings/download/sources",
      "/settings/download/engine",
    ]);
    expect(links.map((link) => link.getAttribute("aria-current"))).toEqual([null, "page"]);
  });

  it("marks the tab of the current path", () => {
    state.pathname = "/settings/system/logs";
    render(<SettingsTabbedPage pageId="system">{null}</SettingsTabbedPage>);
    const links = tabs(t(SETTINGS_PAGE_BY_ID.system.labelKey));
    expect(links.map((link) => link.getAttribute("aria-current"))).toEqual([null, "page"]);
  });

  it("shows the maintenance counts above zero on their tabs for an admin", () => {
    render(<SettingsTabbedPage pageId="maintenance">{null}</SettingsTabbedPage>);
    expect(state.countsEnabled).toHaveBeenCalledWith(true);
    const links = tabs(t(SETTINGS_PAGE_BY_ID.maintenance.labelKey));
    const expected = SETTINGS_TABS.maintenance.map((tab) => {
      const count = tab.countKey ? state.counts[tab.countKey] : 0;
      return `${t(tab.labelKey)}${count > 0 ? count : ""}`;
    });
    expect(links.map((link) => link.textContent)).toEqual(expected);
    expect(expected.join("")).toContain("12");
  });

  it("shows no number on the Disk tab, whatever the disk count is", () => {
    state.counts.disk = 2;
    render(<SettingsTabbedPage pageId="maintenance">{null}</SettingsTabbedPage>);
    const disk = tabs(t(SETTINGS_PAGE_BY_ID.maintenance.labelKey)).find(
      (link) => link.getAttribute("href") === "/settings/maintenance/disk"
    );
    expect(disk?.textContent).toBe("Disk");
  });

  it("lights a warning dot on the Disk tab, named Needs attention, while the disk count is above zero", () => {
    state.counts.disk = 1;
    render(<SettingsTabbedPage pageId="maintenance">{null}</SettingsTabbedPage>);
    const dots = screen.getAllByRole("img", { name: "Needs attention" });
    expect(dots).toHaveLength(1);
    expect(dots[0].closest("a")).toHaveAttribute("href", "/settings/maintenance/disk");
  });

  it("lights the Engine tab, and only it, while the server preset downloads nothing", () => {
    state.serverPreset = true;
    render(<SettingsTabbedPage pageId="download">{null}</SettingsTabbedPage>);
    const dots = screen.getAllByRole("img", { name: "Needs attention" });
    expect(dots).toHaveLength(1);
    expect(dots[0].closest("a")).toHaveAttribute("href", "/settings/download/engine");
  });

  it("draws no dot on any tab while the disk count is zero", () => {
    state.counts.disk = 0;
    render(<SettingsTabbedPage pageId="maintenance">{null}</SettingsTabbedPage>);
    expect(screen.queryByRole("img", { name: "Needs attention" })).not.toBeInTheDocument();
  });

  it("does not ask for counts on another tabbed page", () => {
    state.pathname = "/settings/library/scan";
    render(<SettingsTabbedPage pageId="library">{null}</SettingsTabbedPage>);
    expect(state.countsEnabled).toHaveBeenCalledWith(false);
    expect(state.countsEnabled).not.toHaveBeenCalledWith(true);
  });

  it("does not ask for counts for a member", () => {
    state.isAdmin = false;
    render(<SettingsTabbedPage pageId="maintenance">{null}</SettingsTabbedPage>);
    expect(state.countsEnabled).toHaveBeenCalledWith(false);
    expect(state.countsEnabled).not.toHaveBeenCalledWith(true);
    const links = tabs(t(SETTINGS_PAGE_BY_ID.maintenance.labelKey));
    expect(links.map((link) => link.textContent)).toEqual(SETTINGS_TABS.maintenance.map((tab) => t(tab.labelKey)));
  });
});
