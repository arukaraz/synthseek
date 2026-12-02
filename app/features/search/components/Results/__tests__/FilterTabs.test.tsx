import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@test/test-utils";
import { FilterTabs } from "../FilterTabs";
import { ContentType } from "@api/__generated__/types";
import { SEARCH_PAGE_TABS } from "../../../constants";

describe("FilterTabs", () => {
  const defaultProps = {
    tabs: SEARCH_PAGE_TABS,
    activeFilter: "all" as const,
    onFilterChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the tabs it is given, in the order given", () => {
    render(<FilterTabs {...defaultProps} />);

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "All",
      "Songs",
      "Artists",
      "Albums",
      "Playlists",
    ]);
  });

  it("marks only the active tab as selected", () => {
    render(<FilterTabs {...defaultProps} activeFilter={ContentType.enum.album} />);

    expect(screen.getByRole("tab", { name: "Albums" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "All" })).toHaveAttribute("aria-selected", "false");
  });

  it("applies active styling to selected filter", () => {
    render(<FilterTabs {...defaultProps} activeFilter="all" />);

    expect(screen.getByText("All")).toHaveClass("bg-fg", "text-surface");
  });

  it("applies inactive styling to non-selected filters", () => {
    render(<FilterTabs {...defaultProps} activeFilter="all" />);

    expect(screen.getByText("Albums")).toHaveClass("bg-fg/5");
  });

  it("calls onFilterChange with correct content type for each tab", () => {
    const onFilterChange = vi.fn();
    render(<FilterTabs {...defaultProps} onFilterChange={onFilterChange} />);

    fireEvent.click(screen.getByText("Songs"));
    expect(onFilterChange).toHaveBeenCalledWith(ContentType.enum.track);

    fireEvent.click(screen.getByText("Artists"));
    expect(onFilterChange).toHaveBeenCalledWith(ContentType.enum.artist);

    fireEvent.click(screen.getByText("Playlists"));
    expect(onFilterChange).toHaveBeenCalledWith(ContentType.enum.playlist);

    fireEvent.click(screen.getByText("All"));
    expect(onFilterChange).toHaveBeenCalledWith("all");
  });

  it("applies data-cy attributes to tabs", () => {
    const { container } = render(<FilterTabs {...defaultProps} />);

    expect(container.querySelector('[data-cy="filter-tab-all"]')).toBeInTheDocument();
    expect(container.querySelector('[data-cy="filter-tab-album"]')).toBeInTheDocument();
    expect(container.querySelector('[data-cy="filter-tab-track"]')).toBeInTheDocument();
  });
});
