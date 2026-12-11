import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createMockMutation, createMockQuery } from "@test/mocks/trpc.mock";
import { createMockLogEntry, createMockSettings, createMockUseLogStatus } from "@test/mocks/feature-hooks.mock";

vi.mock("@hooks/api/queries/useSettings", () => ({
  useSettings: () => createMockQuery(createMockSettings()),
}));

vi.mock("@hooks/api/mutations/settings/useUpdateLogLevel", () => ({
  useUpdateLogLevel: () => createMockMutation(),
}));

vi.mock("@hooks/api/mutations/settings/useLogConfiguration", () => ({
  useClearLogs: () => createMockMutation(),
  useUpdateLogMaxSize: () => createMockMutation(),
}));

vi.mock("@hooks/api/queries/useLogStatus", () => ({
  useLogStatus: () => createMockUseLogStatus(),
}));

vi.mock("@hooks/api/queries/useLogTail", () => ({
  useLogTail: () => createMockQuery({ file: "synthseek.log", entries: [createMockLogEntry()] }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@utils/download", () => ({
  triggerDownload: vi.fn().mockResolvedValue(undefined),
  downloadText: vi.fn(),
}));

import { LogsSection } from "../LogsSection";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("LogsSection", () => {
  it("composes the viewer, the export and the configuration cards in that order", () => {
    render(<LogsSection />);

    const titles = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(titles).toEqual([
      enSettings.logs.viewer.title,
      enSettings.logs.export.title,
      enSettings.logs.configuration.title,
    ]);
  });

  it("no longer renders a separate Level card", () => {
    render(<LogsSection />);

    expect(screen.queryByRole("heading", { level: 2, name: "Level" })).not.toBeInTheDocument();
  });

  it("leaves the page header to the System layout that hosts it as a tab", () => {
    render(<LogsSection />);

    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });
});
