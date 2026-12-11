import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createMockMutation, createMockQuery, type MockMutationResult } from "@test/mocks/trpc.mock";
import { createMockSettings } from "@test/mocks/feature-hooks.mock";

type SettingsOutput = ReturnType<typeof createMockSettings>;

let settingsQuery = createMockQuery<SettingsOutput | undefined>(createMockSettings());
let updateLogLevel: MockMutationResult = createMockMutation();

vi.mock("@hooks/api/queries/useSettings", () => ({
  useSettings: () => settingsQuery,
}));

vi.mock("@hooks/api/mutations/settings/useUpdateLogLevel", () => ({
  useUpdateLogLevel: () => updateLogLevel,
}));

import { LogLevelRow } from "../LogLevelRow";

const copy = enSettings.logs.configuration.level;

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  settingsQuery = createMockQuery<SettingsOutput | undefined>(createMockSettings());
  updateLogLevel = createMockMutation();
});

describe("LogLevelRow", () => {
  it("renders the label and description", () => {
    render(<LogLevelRow />);
    expect(screen.getByText(copy.label)).toBeInTheDocument();
    expect(screen.getByText(copy.description)).toBeInTheDocument();
  });

  it("shows the loading label while settings load", () => {
    settingsQuery = createMockQuery<SettingsOutput | undefined>(undefined, { isLoading: true });
    render(<LogLevelRow />);
    expect(screen.getByText(copy.loading)).toBeInTheDocument();
  });

  it("checks the radio matching the current log level", () => {
    settingsQuery = createMockQuery<SettingsOutput | undefined>(
      createMockSettings({ system: { ...createMockSettings().system, logLevel: "WARN" } })
    );
    render(<LogLevelRow />);
    expect(screen.getByRole("radio", { name: copy.options.warn })).toHaveAttribute("aria-checked", "true");
  });

  it("dispatches the chosen level through the mutation", async () => {
    render(<LogLevelRow />);
    await userEvent.click(screen.getByRole("radio", { name: copy.options.debug }));
    expect(updateLogLevel.mutate).toHaveBeenCalledWith({ level: "DEBUG" });
  });

  it("disables the control while the mutation is pending", () => {
    updateLogLevel = createMockMutation({ isPending: true });
    render(<LogLevelRow />);
    expect(screen.getByRole("radio", { name: copy.options.info })).toBeDisabled();
  });
});
