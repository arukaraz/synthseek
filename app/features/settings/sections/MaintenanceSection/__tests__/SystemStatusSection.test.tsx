import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import i18n from "@modules/i18n";
import { formatDateTime } from "@utils/formatters";

import type { SystemProblem } from "../../../types";
import { SystemStatusSection } from "../SystemStatusSection";
import type { SystemProblemCopyParams } from "../types";

const auth = vi.hoisted(() => ({ isAdmin: true }));

const useSystemStatus = vi.hoisted(() => vi.fn());

vi.mock("@hooks/api/queries/useSystemStatus", () => ({
  useSystemStatus: (enabled: boolean) => useSystemStatus(enabled),
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: auth.isAdmin, currentUser: null, isLoading: false }),
}));

const CHECKED_AT = new Date(2026, 8, 29, 14, 32);

const EVERY_KIND: SystemProblem[] = [
  { kind: "downloads_unwritable", path: "/data/downloads", puid: "", pgid: "" },
  { kind: "library_inaccessible", label: "Music", path: "/data/music", puid: "99", pgid: "100" },
  { kind: "library_read_only", label: "Archive", path: "/data/music-ro", puid: "1001", pgid: "" },
  { kind: "catalog_unreachable" },
  { kind: "lastfm_key_needs_pro" },
  { kind: "acoustid_user_key_soon", requiredFrom: new Date("2027-01-01T00:00:00Z") },
  { kind: "acoustid_user_key_missing", requiredFrom: new Date("2027-01-01T00:00:00Z") },
  { kind: "acoustid_user_key_refused", code: 21 },
  { kind: "config_value_ignored", name: "ADMIN_MIGRATION_PASSWORD" },
  { kind: "data_low_space", freeBytes: 4.2 * 1024 ** 3 },
  { kind: "downloads_low_space", freeBytes: 3 * 1024 ** 3 },
  { kind: "library_low_space", label: "Main", freeBytes: 2.5 * 1024 ** 3 },
];

function renderWith(result: { data?: { checkedAt: Date | null; problems: SystemProblem[] }; isError?: boolean }) {
  useSystemStatus.mockReturnValue({ data: result.data, isError: result.isError ?? false });
  return render(<SystemStatusSection />);
}

function copyOf(kind: SystemProblem["kind"], part: "title" | "effect" | "fix", params: SystemProblemCopyParams = {}) {
  return i18n.t(`settings:maintenance.systemStatus.problems.${kind}.${part}`, params);
}

afterEach(() => {
  cleanup();
  useSystemStatus.mockReset();
  auth.isAdmin = true;
});

describe("SystemStatusSection", () => {
  it("fetches the status only for an admin", () => {
    auth.isAdmin = false;
    renderWith({});

    expect(useSystemStatus).toHaveBeenCalledWith(false);
    expect(useSystemStatus).not.toHaveBeenCalledWith(true);
  });

  it("renders one row per problem with its title, effect and fix", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    expect(screen.getAllByRole("listitem")).toHaveLength(EVERY_KIND.length);
    for (const problem of EVERY_KIND) {
      expect(screen.getByRole("heading", { name: copyOf(problem.kind, "title") })).toBeInTheDocument();
    }
  });

  it("fills the folder, and the container default 1000 for an unknown owner, into a downloads problem", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    expect(screen.getByText(copyOf("downloads_unwritable", "effect", { path: "/data/downloads" }))).toBeInTheDocument();
    expect(screen.getByText(copyOf("downloads_unwritable", "fix", { puid: "1000", pgid: "1000" }))).toBeInTheDocument();
  });

  it("keeps a known owner in the fix command rather than the default", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    expect(
      screen.getByText(copyOf("library_inaccessible", "effect", { label: "Music", path: "/data/music" }))
    ).toBeInTheDocument();
    expect(screen.getByText(copyOf("library_inaccessible", "fix", { puid: "99", pgid: "100" }))).toBeInTheDocument();
  });

  it("defaults only the owner part that is unknown", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    expect(
      screen.getByText(copyOf("library_read_only", "effect", { label: "Archive", path: "/data/music-ro" }))
    ).toBeInTheDocument();
    expect(screen.getByText(copyOf("library_read_only", "fix", { puid: "1001", pgid: "1000" }))).toBeInTheDocument();
  });

  it("names the library path a problem is about, one row per path", () => {
    renderWith({
      data: {
        checkedAt: CHECKED_AT,
        problems: [
          { kind: "library_inaccessible", label: "NAS", path: "/mnt/nas", puid: "1", pgid: "1" },
          { kind: "library_inaccessible", label: "USB", path: "/mnt/usb", puid: "1", pgid: "1" },
        ],
      },
    });

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText(/Music meant for NAS waits/)).toBeInTheDocument();
    expect(screen.getByText(/Music meant for USB waits/)).toBeInTheDocument();
  });

  it("explains an unreachable catalog without any placeholders", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    expect(screen.getByText(copyOf("catalog_unreachable", "effect"))).toBeInTheDocument();
    expect(screen.getByText(copyOf("catalog_unreachable", "fix"))).toBeInTheDocument();
  });

  it("tells a refused Last.fm key that Pro is the probable cause and where to remove it", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: [{ kind: "lastfm_key_needs_pro" }] } });

    expect(screen.getByRole("heading", { name: "Last.fm stopped accepting your API key" })).toBeInTheDocument();
    expect(screen.getByText(/Last\.fm Pro, so that is probably why; a key can also be suspended/)).toBeInTheDocument();
    expect(screen.getByText(/Settings > Metadata/)).toBeInTheDocument();
  });

  it("dates the AcoustID user key notice from the server's cutoff and names the refused key's code", () => {
    const requiredFrom = new Date("2027-01-01T00:00:00Z");
    renderWith({
      data: {
        checkedAt: CHECKED_AT,
        problems: [
          { kind: "acoustid_user_key_soon", requiredFrom },
          { kind: "acoustid_user_key_refused", code: 6 },
        ],
      },
    });

    expect(screen.getByRole("heading", { name: "AcoustID will soon need a user key" })).toBeInTheDocument();
    expect(
      screen.getByText(/^From January 1, 2027, AcoustID will only answer if you have a user key/)
    ).toBeInTheDocument();
    expect(screen.getByText(/saved user key \(code 6\)/)).toBeInTheDocument();
  });

  it("names the ignored setting", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    expect(
      screen.getByText(copyOf("config_value_ignored", "effect", { name: "ADMIN_MIGRATION_PASSWORD" }))
    ).toBeInTheDocument();
    expect(screen.getByText(copyOf("config_value_ignored", "fix"))).toBeInTheDocument();
  });

  it("renders the data, downloads and library low space rows with the free room formatted", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    expect(screen.getByText(copyOf("data_low_space", "effect", { free: "4.2 GB" }))).toHaveTextContent(
      "4.2 GB free on the disk that holds it"
    );
    expect(screen.getByText(copyOf("data_low_space", "fix"))).toBeInTheDocument();
    expect(screen.getByText(copyOf("downloads_low_space", "effect", { free: "3.0 GB" }))).toBeInTheDocument();
    expect(screen.getByText(copyOf("downloads_low_space", "fix"))).toBeInTheDocument();
    expect(
      screen.getByText(copyOf("library_low_space", "effect", { free: "2.5 GB", label: "Main" }))
    ).toHaveTextContent("2.5 GB free on the disk that holds Main");
    expect(screen.getByText(copyOf("library_low_space", "fix"))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "The data folder is low on space" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "The downloads folder is low on space" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "A library path is low on space" })).toBeInTheDocument();
  });

  it("carries no button to the Disk tab on a low space row", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: [{ kind: "data_low_space", freeBytes: 1024 ** 3 }] } });

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("leaves no placeholder unfilled in any row", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: EVERY_KIND } });

    for (const item of screen.getAllByRole("listitem")) {
      expect(item.textContent).not.toContain("{{");
    }
  });

  it("says everything is working, and when it was last checked, when there are no problems", () => {
    renderWith({ data: { checkedAt: CHECKED_AT, problems: [] } });

    expect(screen.getByText(i18n.t("settings:maintenance.systemStatus.allClear"))).toBeInTheDocument();
    expect(
      screen.getByText(i18n.t("settings:maintenance.systemStatus.lastChecked", { time: formatDateTime(CHECKED_AT) }))
    ).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("shows a loading state until the first answer arrives", () => {
    renderWith({});

    expect(screen.getByText(i18n.t("components:loading.section"))).toBeInTheDocument();
    expect(screen.queryByText(i18n.t("settings:maintenance.systemStatus.allClear"))).not.toBeInTheDocument();
  });

  it("says the status could not be loaded, rather than claiming all is well, when the query fails", () => {
    renderWith({ isError: true });

    expect(screen.getByRole("alert")).toHaveTextContent(i18n.t("settings:maintenance.systemStatus.loadError"));
    expect(screen.queryByText(i18n.t("settings:maintenance.systemStatus.allClear"))).not.toBeInTheDocument();
  });
});
