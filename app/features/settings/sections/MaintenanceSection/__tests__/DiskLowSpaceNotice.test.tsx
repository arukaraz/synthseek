import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import i18n from "@modules/i18n";

import type { SystemProblem } from "../../../types";
import { DiskLowSpaceNotice } from "../DiskLowSpaceNotice";

const auth = vi.hoisted(() => ({ isAdmin: true }));
const useSystemStatus = vi.hoisted(() => vi.fn());

vi.mock("@hooks/api/queries/useSystemStatus", () => ({
  useSystemStatus: (enabled: boolean) => useSystemStatus(enabled),
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: auth.isAdmin, currentUser: null, isLoading: false }),
}));

const GIB = 1024 ** 3;

function renderWith(problems: SystemProblem[] | undefined) {
  useSystemStatus.mockReturnValue({ data: problems === undefined ? undefined : { checkedAt: null, problems } });
  return render(<DiskLowSpaceNotice />);
}

afterEach(() => {
  cleanup();
  useSystemStatus.mockReset();
  auth.isAdmin = true;
});

describe("DiskLowSpaceNotice", () => {
  it("renders nothing while the status is loading", () => {
    const { container } = renderWith(undefined);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when no folder is low on space", () => {
    const { container } = renderWith([{ kind: "catalog_unreachable" }]);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows one warning for the data folder with its free room", () => {
    renderWith([{ kind: "data_low_space", freeBytes: 4.2 * GIB }]);

    const notice = screen.getByRole("status");
    expect(notice).toHaveTextContent("The data folder is low on space");
    expect(notice).toHaveTextContent(
      "4.2 GB free on the disk that holds it. The list below shows what Synthseek keeps there."
    );
  });

  it("shows one warning for the downloads folder", () => {
    renderWith([{ kind: "downloads_low_space", freeBytes: 3 * GIB }]);

    const notice = screen.getByRole("status");
    expect(notice).toHaveTextContent("The downloads folder is low on space");
    expect(notice).toHaveTextContent("3.0 GB free on the disk that holds it.");
  });

  it("shows one warning per folder when both are low", () => {
    renderWith([
      { kind: "data_low_space", freeBytes: 4 * GIB },
      { kind: "downloads_low_space", freeBytes: 2 * GIB },
    ]);

    const notices = screen.getAllByRole("status");
    expect(notices).toHaveLength(2);
    expect(notices[0]).toHaveTextContent(i18n.t("settings:maintenance.systemStatus.problems.data_low_space.title"));
    expect(notices[1]).toHaveTextContent(
      i18n.t("settings:maintenance.systemStatus.problems.downloads_low_space.title")
    );
  });

  it("does not show a low library path", () => {
    const { container } = renderWith([{ kind: "library_low_space", label: "Main", freeBytes: 2 * GIB }]);
    expect(container).toBeEmptyDOMElement();
  });

  it("asks for the status only for an admin", () => {
    auth.isAdmin = false;
    renderWith(undefined);

    expect(useSystemStatus).toHaveBeenCalledWith(false);
    expect(useSystemStatus).not.toHaveBeenCalledWith(true);
  });
});
