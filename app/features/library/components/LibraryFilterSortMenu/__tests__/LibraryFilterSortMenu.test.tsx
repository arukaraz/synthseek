import { describe, it, expect, vi, beforeEach } from "vitest";

import { createLibraryController } from "@test/factories";
import { renderWithProviders, screen } from "@test/test-utils";
import type { LibraryUrlController } from "../../../hooks/useLibraryUrlState";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const useLibraryCountsMock = vi.hoisted(() => vi.fn());

const useStationsMock = vi.hoisted(() => vi.fn());

vi.mock("@hooks/api", () => ({
  useLibraryCounts: useLibraryCountsMock,
}));

vi.mock("@hooks/api/queries/internet-radio/useInternetRadioStations", () => ({
  useInternetRadioStations: useStationsMock,
}));

interface CapturedProps {
  filter: {
    value: string;
    options: { value: string; count?: number }[];
    optionAction?: {
      activeValue: string;
      label: (value: string, active: boolean) => string;
      onSelect: (value: string) => void;
    };
    note?: string;
  };
  sort: { value: string; options: { value: string }[] };
  direction: { value: string };
}

const captured: { props?: CapturedProps } = {};

vi.mock("@components/ui/FilterSortDropdown", () => ({
  FilterSortDropdown: (props: CapturedProps) => {
    captured.props = props;
    return (
      <div data-testid="dropdown">
        {props.filter.options.map((option) => (
          <span key={option.value} data-testid={`view-${option.value}`}>
            {option.value}:{option.count ?? "none"}
          </span>
        ))}
      </div>
    );
  },
}));

import { VIEW_CONFIG } from "../../../constants";
import { LibraryFilterSortMenu } from "../LibraryFilterSortMenu";
import type { LibraryFilterSortMenuProps } from "../types";

function makeController(overrides?: Partial<LibraryUrlController>): LibraryUrlController {
  return createLibraryController(overrides);
}

describe("LibraryFilterSortMenu", () => {
  beforeEach(() => {
    captured.props = undefined;
    useLibraryCountsMock.mockReset();
    useStationsMock.mockReset();
    useStationsMock.mockReturnValue({ data: undefined });
  });

  it("wires the live counts into the per-view options", () => {
    useLibraryCountsMock.mockReturnValue({ data: { tracks: 12, albums: 3, artists: 7, playlists: 2 } });
    useStationsMock.mockReturnValue({ data: [{ id: "a" }, { id: "b" }] });

    renderMenu();

    expect(screen.getByTestId("view-tracks")).toHaveTextContent("tracks:12");
    expect(screen.getByTestId("view-artists")).toHaveTextContent("artists:7");
    expect(screen.getByTestId("view-stations")).toHaveTextContent("stations:2");
  });

  it("leaves the counts undefined while they are still loading", () => {
    useLibraryCountsMock.mockReturnValue({ data: undefined });

    renderMenu();

    expect(screen.getByTestId("view-albums")).toHaveTextContent("albums:none");
  });

  it("maps the active view's sort options and forwards the current sort and direction", () => {
    useLibraryCountsMock.mockReturnValue({ data: undefined });

    renderMenu({ controller: makeController({ sort: "title", effectiveDirection: "asc" }) });

    expect(captured.props?.sort.value).toBe("title");
    expect(captured.props?.direction.value).toBe("asc");
    expect(captured.props?.sort.options.map((option) => option.value)).toEqual(
      VIEW_CONFIG.tracks.sortOptions.map((option) => option.value)
    );
  });

  it("puts a house beside each view that sets the account's default view", () => {
    useLibraryCountsMock.mockReturnValue({ data: undefined });
    const onSetDefaultView = vi.fn();
    const onViewChange = vi.fn();

    renderMenu({ defaultView: "albums", onSetDefaultView, onViewChange });

    const action = captured.props?.filter.optionAction;
    expect(action?.activeValue).toBe("albums");
    expect(action?.label("artists", false)).toBe("page.defaultView.set");
    expect(action?.label("albums", true)).toBe("page.defaultView.current");
    expect(captured.props?.filter.note).toBe("page.defaultView.note");

    action?.onSelect("artists");
    expect(onSetDefaultView).toHaveBeenCalledWith("artists");
    expect(onViewChange).not.toHaveBeenCalled();
  });
});

function renderMenu(props: Partial<LibraryFilterSortMenuProps> = {}) {
  return renderWithProviders(
    <LibraryFilterSortMenu
      controller={makeController()}
      onViewChange={vi.fn()}
      defaultView="tracks"
      onSetDefaultView={vi.fn()}
      {...props}
    />
  );
}
