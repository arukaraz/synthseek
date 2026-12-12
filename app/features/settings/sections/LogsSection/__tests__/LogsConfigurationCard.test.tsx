import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TooltipProvider } from "@components/ui/Tooltip";
import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createErrorQuery, createLoadingQuery, createMockMutation, createMockQuery } from "@test/mocks/trpc.mock";
import { createMockLogStatus, createMockSettings, createMockUseLogStatus } from "@test/mocks/feature-hooks.mock";

const MIB = 1024 * 1024;

const clearLogs = createMockMutation();
const updateLimit = createMockMutation();
const updateLevel = createMockMutation();
let statusQuery = createMockUseLogStatus();
let savedMebibytes = 50;

vi.mock("@hooks/api/mutations/settings/useLogConfiguration", () => ({
  useClearLogs: () => clearLogs,
  useUpdateLogMaxSize: () => updateLimit,
}));

vi.mock("@hooks/api/mutations/settings/useUpdateLogLevel", () => ({
  useUpdateLogLevel: () => updateLevel,
}));

vi.mock("@hooks/api/queries/useLogStatus", () => ({ useLogStatus: () => statusQuery }));

vi.mock("@hooks/api/queries/useSettings", () => ({
  useSettings: () =>
    createMockQuery(
      createMockSettings({ system: { ...createMockSettings().system, logMaxSizeMb: savedMebibytes, logLevel: "INFO" } })
    ),
}));

import { LogsConfigurationCard } from "../LogsConfigurationCard";

const copy = enSettings.logs.configuration;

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
  savedMebibytes = 50;
  statusQuery = createMockUseLogStatus();
});

describe("LogsConfigurationCard", () => {
  it("shows the card title and its description", () => {
    render(<LogsConfigurationCard />);

    expect(screen.getByRole("heading", { level: 2, name: copy.title })).toBeInTheDocument();
    expect(screen.getByText(copy.description)).toBeInTheDocument();
  });

  it("applies a level on click without going through the save bar", async () => {
    render(<LogsConfigurationCard />);

    await userEvent.click(screen.getByRole("radio", { name: copy.level.options.debug }));

    expect(updateLevel.mutate).toHaveBeenCalledWith({ level: "DEBUG" });
    expect(screen.queryByRole("button", { name: enSettings.shell.saveBar.save })).not.toBeInTheDocument();
  });

  it("shows the size against the limit", () => {
    render(<LogsConfigurationCard />);

    expect(screen.getByText("20.0 MB of 50 MB")).toBeInTheDocument();
    expect(screen.queryByText(copy.size.trimming)).not.toBeInTheDocument();
  });

  it("shows the busy line while the server drops the oldest lines", () => {
    statusQuery = createMockUseLogStatus({ trimming: true, sizeBytes: 80 * MIB });
    render(<LogsConfigurationCard />);

    expect(screen.getByText(copy.size.trimming)).toBeInTheDocument();
  });

  it("shows the date of the oldest line", () => {
    render(<LogsConfigurationCard />);

    expect(screen.getByText("June 6, 2026")).toBeInTheDocument();
  });

  it("shows a dash when there is no oldest line", () => {
    statusQuery = createMockUseLogStatus({ oldestLineAt: null });
    render(<LogsConfigurationCard />);

    expect(screen.getByText("-")).toBeInTheDocument();
  });

  it("locks Clear logs with its reason when the logs are empty", async () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 0, oldestLineAt: null });
    render(
      <TooltipProvider>
        <LogsConfigurationCard />
      </TooltipProvider>
    );

    const locked = screen.getByRole("button", { name: copy.clear.action });
    expect(locked).toHaveAttribute("aria-disabled", "true");
    await userEvent.hover(locked);
    expect((await screen.findAllByText(copy.clear.locked)).length).toBeGreaterThan(0);
    await userEvent.click(locked);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(clearLogs.mutate).not.toHaveBeenCalled();
  });

  it("clears the logs only after confirmation", async () => {
    render(<LogsConfigurationCard />);

    await userEvent.click(screen.getByRole("button", { name: copy.clear.action }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(copy.clear.confirmTitle)).toBeInTheDocument();
    expect(within(dialog).getByText(copy.clear.confirmMessage)).toBeInTheDocument();
    expect(clearLogs.mutate).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole("button", { name: copy.clear.confirm }));

    expect(clearLogs.mutate).toHaveBeenCalledTimes(1);
  });

  it("does not clear when the dialog is dismissed", async () => {
    render(<LogsConfigurationCard />);

    await userEvent.click(screen.getByRole("button", { name: copy.clear.action }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: enSettings.shell.saveBar.cancel }));

    expect(clearLogs.mutate).not.toHaveBeenCalled();
  });

  it("offers the saved limit in megabytes with the server bounds", () => {
    savedMebibytes = 80;
    render(<LogsConfigurationCard />);

    const input = limitInput();
    expect(input.value).toBe("80");
    expect(input).toHaveAttribute("min", "10");
    expect(input).toHaveAttribute("max", "1024");
    expect(input).toHaveAttribute("step", "10");
  });

  it("saves the draft limit as mebibytes", async () => {
    render(<LogsConfigurationCard />);

    fireEvent.change(limitInput(), { target: { value: "120" } });
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(updateLimit.mutateAsync).toHaveBeenCalledWith({ maxSizeMb: 120 });
    });
  });

  it("warns how much a lower limit drops, when the draft is below the current size", () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 48 * MIB });
    render(<LogsConfigurationCard />);

    expect(screen.queryByText(/Saving drops about/)).not.toBeInTheDocument();

    fireEvent.change(limitInput(), { target: { value: "30" } });

    expect(screen.getByText("Saving drops about 24.0 MB of the oldest lines.")).toBeInTheDocument();
  });

  it("warns under a lower limit the size still fits, when a file is larger than a file of that limit and the server drops down to four fifths", () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 28 * MIB, largestSegmentBytes: 10 * MIB });
    render(<LogsConfigurationCard />);

    fireEvent.change(limitInput(), { target: { value: "30" } });

    expect(screen.getByText("Saving drops about 4.0 MB of the oldest lines.")).toBeInTheDocument();
  });

  it("does not warn under a lower limit the size still fits with no file larger than a file of that limit, since the server trims nothing", () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 28 * MIB, largestSegmentBytes: 6 * MIB });
    render(<LogsConfigurationCard />);

    fireEvent.change(limitInput(), { target: { value: "30" } });

    expect(screen.queryByText(/Saving drops about/)).not.toBeInTheDocument();
  });

  it("takes the bounds of the limit from the server", () => {
    statusQuery = createMockUseLogStatus({ limit: { minSizeMb: 20, maxSizeMb: 512, segmentCount: 5 } });
    render(<LogsConfigurationCard />);

    expect(limitInput()).toHaveAttribute("min", "20");
    expect(limitInput()).toHaveAttribute("max", "512");
  });

  it("does not warn when the lower limit still holds every line", () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 12 * MIB });
    render(<LogsConfigurationCard />);

    fireEvent.change(limitInput(), { target: { value: "30" } });

    expect(screen.queryByText(/Saving drops about/)).not.toBeInTheDocument();
  });

  it("does not warn when the limit is raised", () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 90 * MIB });
    render(<LogsConfigurationCard />);

    fireEvent.change(limitInput(), { target: { value: "100" } });

    expect(screen.queryByText(/Saving drops about/)).not.toBeInTheDocument();
  });

  it("does not warn on a limit nobody changed, though the log is over it", () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 600 * MIB, largestSegmentBytes: 600 * MIB });
    render(<LogsConfigurationCard />);

    expect(screen.queryByText(/Saving drops about/)).not.toBeInTheDocument();
  });

  it("does not warn while the server is already dropping the oldest lines", () => {
    statusQuery = createMockUseLogStatus({ sizeBytes: 600 * MIB, largestSegmentBytes: 600 * MIB, trimming: true });
    render(<LogsConfigurationCard />);

    fireEvent.change(limitInput(), { target: { value: "30" } });

    expect(screen.queryByText(/Saving drops about/)).not.toBeInTheDocument();
  });

  it("shows the loading line in place of the status rows while the status loads", () => {
    statusQuery = createLoadingQuery<ReturnType<typeof createMockLogStatus>>();
    render(<LogsConfigurationCard />);

    expect(screen.getByText(copy.loading)).toBeInTheDocument();
    expect(screen.queryByText(copy.size.label)).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: copy.level.options.info })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: copy.clear.action })).not.toBeInTheDocument();
  });

  it("shows the error line when the status fails to load", () => {
    statusQuery = createErrorQuery<ReturnType<typeof createMockLogStatus>>(new Error("boom"));
    render(<LogsConfigurationCard />);

    expect(screen.getByText(copy.loadError)).toBeInTheDocument();
  });
});
