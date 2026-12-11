import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createErrorQuery, createLoadingQuery, createMockQuery, type MockQueryResult } from "@test/mocks/trpc.mock";

interface DatabaseUsage {
  sizeBytes: number;
  copies: { count: number; sizeBytes: number; keep: number };
}

const MIB = 1024 * 1024;

let databaseQuery: MockQueryResult<DatabaseUsage>;

vi.mock("@hooks/api/queries/useDiskUsage", () => ({ useDatabaseUsage: () => databaseQuery }));

import { DatabaseCard } from "../DatabaseCard";

const copy = enSettings.maintenance.disk.database;

function database(over: Partial<DatabaseUsage["copies"]> = {}, sizeBytes = 74 * MIB) {
  databaseQuery = createMockQuery<DatabaseUsage>({
    sizeBytes,
    copies: { count: 10, sizeBytes: 740 * MIB, keep: 10, ...over },
  });
}

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("DatabaseCard", () => {
  it("shows the size on disk with its number and its unit apart", () => {
    database();
    render(<DatabaseCard />);

    expect(screen.getByText(copy.size.label)).toBeInTheDocument();
    expect(screen.getByText("74.0")).toBeInTheDocument();
    expect(screen.getByText("MB")).toBeInTheDocument();
  });

  it("shows how many copies are kept and the room they take", () => {
    database();
    render(<DatabaseCard />);

    expect(screen.getByText(copy.copies.label)).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("copies")).toBeInTheDocument();
    expect(screen.getByText("740.0 MB")).toBeInTheDocument();
  });

  it("takes the number of copies kept from the server, not from the copy", () => {
    database({ keep: 3, count: 2 });
    render(<DatabaseCard />);

    expect(screen.getByText(/The 3 newest are kept\./)).toBeInTheDocument();
    expect(screen.queryByText(/The 10 newest/)).not.toBeInTheDocument();
  });

  it("uses the singular when one copy is kept", () => {
    database({ keep: 1, count: 1 });
    render(<DatabaseCard />);

    expect(screen.getByText(/The newest one is kept\./)).toBeInTheDocument();
    expect(screen.getByText("copy")).toBeInTheDocument();
  });

  it("has no action", () => {
    database();
    render(<DatabaseCard />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("carries the anchor of the card and of the copies row", () => {
    database();
    const { container } = render(<DatabaseCard />);

    expect(container.querySelector('[data-anchor-target="disk.database"]')).not.toBeNull();
    expect(container.querySelector('[data-anchor-target="disk.databaseCopies"]')).not.toBeNull();
  });

  it("shows the loading line while the figures load", () => {
    databaseQuery = createLoadingQuery<DatabaseUsage>();
    render(<DatabaseCard />);

    expect(screen.getByText(copy.loading)).toBeInTheDocument();
  });

  it("shows the error line when the figures fail to load", () => {
    databaseQuery = createErrorQuery<DatabaseUsage>(new Error("boom"));
    render(<DatabaseCard />);

    expect(screen.getByText(copy.loadError)).toBeInTheDocument();
  });
});
