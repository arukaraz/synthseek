import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import {
  createMockQuery,
  createLoadingQuery,
  createErrorQuery,
  createMockMutation,
  type MockQueryResult,
} from "@test/mocks/trpc.mock";
import { SETTINGS_SEARCH_ENTRIES } from "../../../components/SettingsSearch";
import type { ApiKeySummary } from "../types";

let apiKeysQuery: MockQueryResult<ApiKeySummary[] | undefined> = createMockQuery<ApiKeySummary[] | undefined>([]);
const revoke = createMockMutation();
const confirmMock = vi.fn();

vi.mock("@hooks/api/queries/useApiKeys", () => ({
  useApiKeys: () => apiKeysQuery,
}));

vi.mock("@hooks/api/mutations/api-keys/useRevokeApiKey", () => ({
  useRevokeApiKey: () => revoke,
}));

vi.mock("@utils/confirm", () => ({
  confirm: (...args: unknown[]) => confirmMock(...args),
}));

vi.mock("@hooks/api/mutations/api-keys/useCreateApiKey", () => ({
  useCreateApiKey: () => createMockMutation(),
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: false }),
}));

import { ApiKeysCard } from "../ApiKeysCard";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  apiKeysQuery = createMockQuery<ApiKeySummary[] | undefined>([]);
});

const key: ApiKeySummary = {
  id: "key-1",
  name: "Claude Desktop",
  prefix: "ssk_a1b2c3d4",
  scopes: ["mcp"],
  last_used_at: null,
  created_at: new Date("2024-01-01T00:00:00Z"),
};

describe("ApiKeysCard", () => {
  it("renders as a settings card titled for API keys that the settings search can scroll to", () => {
    render(<ApiKeysCard />);

    const entry = SETTINGS_SEARCH_ENTRIES.find((candidate) => candidate.labelKey === "api.keys.title");
    const title = screen.getByRole("heading", { level: 2, name: enSettings.api.keys.title });
    expect(entry?.anchor).toBeDefined();
    expect(title.closest("section")).toHaveAttribute("data-anchor-target", entry?.anchor);
  });

  it("shows the loading state while keys are fetching", () => {
    apiKeysQuery = createLoadingQuery<ApiKeySummary[]>();
    render(<ApiKeysCard />);

    expect(screen.getByText(enSettings.api.keys.loading)).toBeInTheDocument();
  });

  it("shows the error message when the query fails", () => {
    apiKeysQuery = createErrorQuery<ApiKeySummary[]>(new Error("offline"));
    render(<ApiKeysCard />);

    expect(screen.getByText(/Failed to load keys/i)).toBeInTheDocument();
    expect(screen.getByText(/offline/i)).toBeInTheDocument();
  });

  it("shows the empty state when there are no keys", () => {
    apiKeysQuery = createMockQuery<ApiKeySummary[]>([]);
    render(<ApiKeysCard />);

    expect(screen.getByText(enSettings.api.keys.empty)).toBeInTheDocument();
  });

  it("lists the keys in a table with their created and last-used columns", () => {
    const usedKey: ApiKeySummary = { ...key, id: "key-2", name: "Cursor", last_used_at: new Date() };
    apiKeysQuery = createMockQuery<ApiKeySummary[]>([key, usedKey]);
    render(<ApiKeysCard />);

    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: enSettings.credentialTable.columns.name })).toBeVisible();
    expect(
      within(table).getByRole("columnheader", { name: enSettings.credentialTable.columns.lastUsed })
    ).toBeVisible();
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3);
    expect(within(rows[1]).getByText("Claude Desktop")).toBeInTheDocument();
    expect(within(rows[1]).getByText(enSettings.credentialTable.neverUsed)).toBeInTheDocument();
    expect(within(rows[2]).queryByText(enSettings.credentialTable.neverUsed)).not.toBeInTheDocument();
  });

  it("names each key's access in the scope picker's order, whatever order it was stored in", () => {
    const integration: ApiKeySummary = {
      ...key,
      id: "key-3",
      name: "Dashboard",
      scopes: ["playlists:write", "library:read", "mcp"],
    };
    apiKeysQuery = createMockQuery<ApiKeySummary[]>([key, integration]);
    render(<ApiKeysCard />);

    const table = screen.getByRole("table");
    expect(
      within(table).getByRole("columnheader", { name: enSettings.credentialTable.columns.access })
    ).toBeInTheDocument();
    const rows = within(table).getAllByRole("row");
    const scopes = enSettings.api.scopes;
    expect(within(rows[1]).getByText(scopes.assistant.short)).toBeInTheDocument();
    expect(
      within(rows[2]).getByText(
        [scopes.assistant.short, scopes.libraryRead.short, scopes.playlistsWrite.short].join(", ")
      )
    ).toBeInTheDocument();
  });

  it("revokes a key only once the confirmation is accepted", async () => {
    apiKeysQuery = createMockQuery<ApiKeySummary[]>([key]);
    confirmMock.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(<ApiKeysCard />);

    const button = screen.getByRole("button", { name: /Revoke Claude Desktop/i });
    await userEvent.click(button);
    expect(confirmMock).toHaveBeenCalledWith(expect.objectContaining({ message: enSettings.api.revoke.message }));
    expect(revoke.mutate).not.toHaveBeenCalled();

    await userEvent.click(button);
    expect(revoke.mutate).toHaveBeenCalledWith({ id: "key-1" });
  });

  it("opens the create dialog from the new-key button", async () => {
    apiKeysQuery = createMockQuery<ApiKeySummary[]>([]);
    render(<ApiKeysCard />);

    await userEvent.click(screen.getByRole("button", { name: new RegExp(enSettings.api.keys.newKey, "i") }));

    expect(screen.getByText(enSettings.api.create.title)).toBeInTheDocument();
  });
});
