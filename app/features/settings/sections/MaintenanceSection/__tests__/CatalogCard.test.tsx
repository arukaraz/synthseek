import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TooltipProvider } from "@components/ui/Tooltip";
import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import {
  createErrorQuery,
  createLoadingQuery,
  createMockMutation,
  createMockQuery,
  type MockQueryResult,
} from "@test/mocks/trpc.mock";

interface CatalogData {
  entryCount: number;
  sizeBytes: number;
}

const MIB = 1024 * 1024;

const clearCatalog = createMockMutation();
let catalogQuery: MockQueryResult<CatalogData>;

vi.mock("@hooks/api/mutations/settings/useCatalogData", () => ({
  useClearCatalogData: () => clearCatalog,
}));

vi.mock("@hooks/api/queries/useDiskUsage", () => ({ useCatalogData: () => catalogQuery }));

import { CatalogCard } from "../CatalogCard";

const copy = enSettings.maintenance.disk.catalog;

function catalog(over: Partial<CatalogData> = {}) {
  catalogQuery = createMockQuery<CatalogData>({ entryCount: 1152, sizeBytes: 8 * MIB, ...over });
}

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("CatalogCard", () => {
  it("shows the count of remembered answers and the room they take inside the database", () => {
    catalog();
    render(<CatalogCard />);

    expect(screen.getByText(copy.title)).toBeInTheDocument();
    expect(screen.getByText(copy.answers.label)).toBeInTheDocument();
    expect(screen.getByText("1,152")).toBeInTheDocument();
    expect(screen.getByText("8.0 MB inside the database")).toBeInTheDocument();
  });

  it("says Empty in place of a size when the answers take no room", () => {
    catalog({ entryCount: 0, sizeBytes: 0 });
    render(
      <TooltipProvider>
        <CatalogCard />
      </TooltipProvider>
    );

    expect(screen.getByText(copy.answers.empty)).toBeInTheDocument();
    expect(screen.queryByText(/inside the database/)).not.toBeInTheDocument();
  });

  it("locks Clear catalog data with its reason when nothing is remembered", async () => {
    catalog({ entryCount: 0, sizeBytes: 0 });
    render(
      <TooltipProvider>
        <CatalogCard />
      </TooltipProvider>
    );

    const locked = screen.getByRole("button", { name: copy.clear.action });
    expect(locked).toHaveAttribute("aria-disabled", "true");
    await userEvent.hover(locked);
    expect((await screen.findAllByText(copy.clear.locked)).length).toBeGreaterThan(0);
    await userEvent.click(locked);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(clearCatalog.mutate).not.toHaveBeenCalled();
  });

  it("clears the catalog data only after confirmation", async () => {
    catalog();
    render(<CatalogCard />);

    await userEvent.click(screen.getByRole("button", { name: copy.clear.action }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(copy.clear.confirmTitle)).toBeInTheDocument();
    expect(within(dialog).getByText(copy.clear.confirmMessage)).toBeInTheDocument();
    expect(clearCatalog.mutate).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: copy.clear.confirm }));

    expect(clearCatalog.mutate).toHaveBeenCalledTimes(1);
  });

  it("does not clear anything when the dialog is cancelled", async () => {
    catalog();
    render(<CatalogCard />);

    await userEvent.click(screen.getByRole("button", { name: copy.clear.action }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: /cancel/i }));

    expect(clearCatalog.mutate).not.toHaveBeenCalled();
  });

  it("carries the anchor of its card", () => {
    catalog();
    const { container } = render(<CatalogCard />);

    expect(container.querySelector('[data-anchor-target="disk.catalog"]')).not.toBeNull();
  });

  it("shows the loading line while the figures load", () => {
    catalogQuery = createLoadingQuery<CatalogData>();
    render(<CatalogCard />);

    expect(screen.getByText(copy.loading)).toBeInTheDocument();
  });

  it("shows the error line when the figures fail to load", () => {
    catalogQuery = createErrorQuery<CatalogData>(new Error("boom"));
    render(<CatalogCard />);

    expect(screen.getByText(copy.loadError)).toBeInTheDocument();
  });
});
