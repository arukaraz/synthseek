import { act, render, screen, userEvent, waitFor } from "@test/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DRAFT_DEBOUNCE_MS } from "@hooks/ui/constants";

import { Toolbar } from "../Toolbar";

const SETTLE_MS = DRAFT_DEBOUNCE_MS + 150;

const { replace, searchParamsRef, totalRef, toolbarMenuSpy } = vi.hoisted(() => ({
  replace: vi.fn(),
  searchParamsRef: { current: new URLSearchParams() },
  totalRef: { current: 0 },
  toolbarMenuSpy: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/requests",
  useSearchParams: () => searchParamsRef.current,
}));

vi.mock("@hooks/api", () => ({
  useRequestSummary: () => ({ data: { total: totalRef.current, downloading: false } }),
}));

vi.mock("../FilterSortMenu", () => ({
  FilterSortMenu: () => <div>filter sort</div>,
}));

vi.mock("../ReviewQueueButton", () => ({
  ReviewQueueButton: () => <div>review queue</div>,
}));

vi.mock("../RequestsToolbarMenu", () => ({
  RequestsToolbarMenu: ({ hasItems }: { hasItems: boolean }) => {
    toolbarMenuSpy(hasItems);
    return <div>toolbar menu</div>;
  },
}));

describe("Toolbar", () => {
  beforeEach(() => {
    searchParamsRef.current = new URLSearchParams();
    totalRef.current = 0;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("composes the filter, search, review and overflow controls", () => {
    render(<Toolbar />);

    expect(screen.getByText("filter sort")).toBeInTheDocument();
    expect(screen.getByText("review queue")).toBeInTheDocument();
    expect(screen.getByText("toolbar menu")).toBeInTheDocument();
  });

  it("passes hasItems=false to the overflow menu when there are no requests", () => {
    render(<Toolbar />);

    expect(toolbarMenuSpy).toHaveBeenCalledWith(false);
  });

  it("passes hasItems=true to the overflow menu when requests exist", () => {
    totalRef.current = 1;
    render(<Toolbar />);

    expect(toolbarMenuSpy).toHaveBeenCalledWith(true);
  });

  it("writes the debounced search query into the url", async () => {
    const user = userEvent.setup();
    render(<Toolbar />);

    await user.type(screen.getByPlaceholderText("Filter..."), "daft");

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/requests?q=daft", { scroll: false });
    });
  });

  it("shows a search that arrives in the url while the page is open, and does not write it back out", async () => {
    const { rerender } = render(<Toolbar />);

    searchParamsRef.current = new URLSearchParams("q=Queen&sort=artist");
    rerender(<Toolbar />);

    await waitFor(() => {
      expect(screen.getAllByPlaceholderText("Filter...")[0]).toHaveValue("Queen");
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
    });
    expect(replace).not.toHaveBeenCalled();
  });

  it("opens the phone's search field around a search the page arrived with", () => {
    searchParamsRef.current = new URLSearchParams("q=Queen");
    render(<Toolbar />);

    const fields = screen.getAllByPlaceholderText("Filter...");

    expect(fields).toHaveLength(2);
    expect(fields[1]).toHaveValue("Queen");
    expect(screen.queryByRole("button", { name: "Open filter" })).not.toBeInTheDocument();
  });

  it("keeps the phone's search field collapsed while nothing is searched", () => {
    render(<Toolbar />);

    expect(screen.getAllByPlaceholderText("Filter...")).toHaveLength(1);
  });
});
