import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

interface CoversStatus {
  ready: boolean;
  sizeBytes: number;
  fileCount: number;
  maxSizeBytes: number;
  trimming: boolean;
  limit: { minSizeMb: number; maxSizeMb: number; trimToFraction: number };
}

const MIB = 1024 * 1024;
const GIB = 1024 * MIB;

const clearCovers = createMockMutation();
const updateLimit = createMockMutation();
let coversQuery: MockQueryResult<CoversStatus>;
let savedMebibytes = 1024;

vi.mock("@hooks/api/mutations/settings/useCovers", () => ({
  useClearCovers: () => clearCovers,
  useUpdateArtworkCacheMaxSize: () => updateLimit,
}));

vi.mock("@hooks/api/queries/useDiskUsage", () => ({ useCoversStatus: () => coversQuery }));

vi.mock("@hooks/api/queries/useSettings", () => ({
  useSettings: () => ({ data: { system: { artworkCacheMaxSizeMb: savedMebibytes } } }),
}));

vi.mock("../CoverArtWriting", () => ({ CoverArtWriting: () => <section data-testid="cover-art-writing" /> }));

import { CoversCard } from "../CoversCard";

const copy = enSettings.maintenance.disk.covers;

function covers(over: Partial<CoversStatus> = {}) {
  coversQuery = createMockQuery<CoversStatus>({
    ready: true,
    sizeBytes: 512 * MIB,
    fileCount: 6721,
    maxSizeBytes: GIB,
    trimming: false,
    limit: { minSizeMb: 256, maxSizeMb: 1024 * 1024, trimToFraction: 0.9 },
    ...over,
  });
}

function limitInput(): HTMLInputElement {
  const input = screen.getByLabelText(copy.limit.ariaLabel);
  if (!(input instanceof HTMLInputElement)) throw new Error("limit control is not an input");
  return input;
}

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  savedMebibytes = 1024;
});

describe("CoversCard", () => {
  it("shows the size against the limit and the number of files", () => {
    covers();
    render(<CoversCard />);

    expect(screen.getByText("512.0 MB of 1 GB")).toBeInTheDocument();
    expect(screen.getByText("6,721")).toBeInTheDocument();
    expect(screen.queryByText(copy.size.trimming)).not.toBeInTheDocument();
  });

  it("shows the busy line while the server trims the covers to fit the limit", () => {
    covers({ trimming: true, sizeBytes: 2 * GIB });
    render(<CoversCard />);

    expect(screen.getByText(copy.size.trimming)).toBeInTheDocument();
  });

  it("shows a counting state in place of partial figures while the covers are being counted", () => {
    covers({ ready: false, sizeBytes: 12 * MIB, fileCount: 40 });
    render(<CoversCard />);

    expect(screen.getAllByText(copy.counting)).toHaveLength(2);
    expect(screen.queryByText(/of 1 GB/)).not.toBeInTheDocument();
    expect(screen.queryByText("40")).not.toBeInTheDocument();
  });

  it("locks Clear covers with its reason when there are no covers on disk", async () => {
    covers({ sizeBytes: 0, fileCount: 0 });
    render(
      <TooltipProvider>
        <CoversCard />
      </TooltipProvider>
    );

    const locked = screen.getByRole("button", { name: copy.clear.action });
    expect(locked).toHaveAttribute("aria-disabled", "true");
    await userEvent.hover(locked);
    expect((await screen.findAllByText(copy.clear.locked)).length).toBeGreaterThan(0);
    await userEvent.click(locked);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(clearCovers.mutate).not.toHaveBeenCalled();
  });

  it("clears the covers only after confirmation", async () => {
    covers();
    render(<CoversCard />);

    await userEvent.click(screen.getByRole("button", { name: copy.clear.action }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(copy.clear.confirmTitle)).toBeInTheDocument();
    expect(clearCovers.mutate).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: copy.clear.confirm }));

    expect(clearCovers.mutate).toHaveBeenCalledTimes(1);
  });

  it("offers the saved limit in gigabytes, with a quarter of a gigabyte as the smallest step", () => {
    savedMebibytes = 1280;
    covers();
    render(<CoversCard />);

    const input = limitInput();
    expect(input.value).toBe("1.25");
    expect(input).toHaveAttribute("min", "0.25");
    expect(input).toHaveAttribute("step", "0.25");
    expect(input).toHaveAttribute("inputmode", "decimal");
  });

  it("saves the draft limit as mebibytes", async () => {
    covers();
    render(<CoversCard />);

    fireEvent.change(limitInput(), { target: { value: "1.75" } });
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(updateLimit.mutateAsync).toHaveBeenCalledWith({ maxSizeMb: 1792 });
    });
  });

  it("saves the smallest step as the server's minimum of 256 mebibytes", async () => {
    covers({ sizeBytes: 100 * MIB });
    render(<CoversCard />);

    fireEvent.change(limitInput(), { target: { value: "0.25" } });
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(updateLimit.mutateAsync).toHaveBeenCalledWith({ maxSizeMb: 256 });
    });
  });

  it("warns how much a lower limit removes, when the draft is below the current size", () => {
    covers({ sizeBytes: 800 * MIB });
    render(<CoversCard />);

    expect(screen.queryByText(/Saving removes about/)).not.toBeInTheDocument();

    fireEvent.change(limitInput(), { target: { value: "0.5" } });

    expect(screen.getByText("Saving removes about 339.2 MB of the covers shown longest ago.")).toBeInTheDocument();
  });

  it("takes the bounds of the limit from the server", () => {
    covers({ limit: { minSizeMb: 512, maxSizeMb: 4096, trimToFraction: 0.9 } });
    render(<CoversCard />);

    expect(limitInput()).toHaveAttribute("min", "0.5");
    expect(limitInput()).toHaveAttribute("max", "4");
  });

  it("does not warn when the lower limit still holds every cover", () => {
    covers({ sizeBytes: 100 * MIB });
    render(<CoversCard />);

    fireEvent.change(limitInput(), { target: { value: "0.5" } });

    expect(screen.queryByText(/Saving removes about/)).not.toBeInTheDocument();
  });

  it("does not warn when the limit is raised", () => {
    covers({ sizeBytes: 3 * GIB });
    render(<CoversCard />);

    fireEvent.change(limitInput(), { target: { value: "2" } });

    expect(screen.queryByText(/Saving removes about/)).not.toBeInTheDocument();
  });

  it("does not warn while the covers are still being counted", () => {
    covers({ ready: false, sizeBytes: 800 * MIB });
    render(<CoversCard />);

    fireEvent.change(limitInput(), { target: { value: "0.5" } });

    expect(screen.queryByText(/Saving removes about/)).not.toBeInTheDocument();
  });

  it("shows the loading line while the status loads", () => {
    coversQuery = createLoadingQuery<CoversStatus>();
    render(<CoversCard />);

    expect(screen.getByText(copy.loading)).toBeInTheDocument();
  });

  it("shows the error line when the status fails to load", () => {
    coversQuery = createErrorQuery<CoversStatus>(new Error("boom"));
    render(<CoversCard />);

    expect(screen.getByText(copy.loadError)).toBeInTheDocument();
  });

  it("holds the writing of covers into files below the cache, whatever the cache status", () => {
    covers();
    const view = render(<CoversCard />);
    const card = view.container.firstElementChild;
    if (!(card instanceof HTMLElement)) throw new Error("expected the card");

    expect(within(card).getByTestId("cover-art-writing")).toBe(card.lastElementChild);

    view.unmount();
    coversQuery = createErrorQuery<CoversStatus>(new Error("boom"));
    render(<CoversCard />);

    expect(screen.getByTestId("cover-art-writing")).toBeInTheDocument();
  });
});
