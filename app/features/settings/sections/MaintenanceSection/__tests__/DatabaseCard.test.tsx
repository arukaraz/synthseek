import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import {
  createErrorQuery,
  createLoadingQuery,
  createMockMutation,
  createMockQuery,
  type MockQueryResult,
} from "@test/mocks/trpc.mock";

interface DatabaseUsage {
  sizeBytes: number;
  copies: { count: number; sizeBytes: number; keep: number; keepBounds: { min: number; max: number } };
}

const MIB = 1024 * 1024;

const updateKept = createMockMutation();
let databaseQuery: MockQueryResult<DatabaseUsage>;

vi.mock("@hooks/api/queries/useDiskUsage", () => ({ useDatabaseUsage: () => databaseQuery }));

vi.mock("@hooks/api/mutations/settings/useDatabaseCopies", () => ({
  useUpdateDatabaseCopiesKept: () => updateKept,
}));

import { DatabaseCard } from "../DatabaseCard";

const copy = enSettings.maintenance.disk.database;

function database(over: Partial<DatabaseUsage["copies"]> = {}, sizeBytes = 74 * MIB) {
  databaseQuery = createMockQuery<DatabaseUsage>({
    sizeBytes,
    copies: { count: 10, sizeBytes: 740 * MIB, keep: 10, keepBounds: { min: 1, max: 50 }, ...over },
  });
}

function keepInput(): HTMLInputElement {
  const input = screen.getByLabelText(copy.keep.ariaLabel);
  if (!(input instanceof HTMLInputElement)) throw new Error("keep control is not an input");
  return input;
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

  it("shows how many copies are on disk and the room they take", () => {
    database();
    render(<DatabaseCard />);

    expect(screen.getByText(copy.copies.label)).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("copies")).toBeInTheDocument();
    expect(screen.getByText("740.0 MB")).toBeInTheDocument();
  });

  it("uses the singular when one copy is on disk", () => {
    database({ keep: 1, count: 1 });
    render(<DatabaseCard />);

    expect(screen.getByText("copy")).toBeInTheDocument();
  });

  it("offers the number of copies to keep the server has, inside the server's bounds", () => {
    database({ keep: 3, count: 2, keepBounds: { min: 2, max: 20 } });
    render(<DatabaseCard />);

    const input = keepInput();
    expect(input.value).toBe("3");
    expect(input).toHaveAttribute("min", "2");
    expect(input).toHaveAttribute("max", "20");
    expect(input).toHaveAttribute("step", "1");
  });

  it("has no button until the number changes", () => {
    database();
    render(<DatabaseCard />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("saves the number typed", async () => {
    database();
    render(<DatabaseCard />);

    fireEvent.change(keepInput(), { target: { value: "4" } });
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(updateKept.mutateAsync).toHaveBeenCalledWith({ keep: 4 });
    });
  });

  it("warns how many copies a lower number deletes", () => {
    database({ keep: 10, count: 7 });
    render(<DatabaseCard />);

    expect(screen.queryByText(/Saving deletes/)).not.toBeInTheDocument();

    fireEvent.change(keepInput(), { target: { value: "4" } });

    expect(screen.getByText("Saving deletes the 3 oldest copies.")).toBeInTheDocument();
  });

  it("warns in the singular when one copy goes", () => {
    database({ keep: 10, count: 5 });
    render(<DatabaseCard />);

    fireEvent.change(keepInput(), { target: { value: "4" } });

    expect(screen.getByText("Saving deletes the oldest copy.")).toBeInTheDocument();
  });

  it("warns by the fewest the server keeps while a number under it is typed", () => {
    database({ keep: 10, count: 7, keepBounds: { min: 2, max: 50 } });
    render(<DatabaseCard />);

    fireEvent.change(keepInput(), { target: { value: "0" } });

    expect(screen.getByText("Saving deletes the 5 oldest copies.")).toBeInTheDocument();
  });

  it("does not warn when the lower number still holds every copy on disk", () => {
    database({ keep: 10, count: 3 });
    render(<DatabaseCard />);

    fireEvent.change(keepInput(), { target: { value: "4" } });

    expect(screen.queryByText(/Saving deletes/)).not.toBeInTheDocument();
  });

  it("does not warn when the number is raised", () => {
    database({ keep: 5, count: 5 });
    render(<DatabaseCard />);

    fireEvent.change(keepInput(), { target: { value: "8" } });

    expect(screen.queryByText(/Saving deletes/)).not.toBeInTheDocument();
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
