import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Role } from "@api/__generated__/types";
import { ANCHOR_REVEAL_EVENT } from "@utils/hash-target-glow";

import {
  createMockMutation,
  createMockQuery,
  createLoadingQuery,
  createErrorQuery,
  type MockQueryResult,
} from "@test/mocks/trpc.mock";
import type { RequestPreset } from "@features/search/components/ConfigRequestModal/types";
import { createDownloadSourcesAvailability } from "@test/factories";
import { createMockUser } from "@test/mocks/feature-hooks.mock";
import type { MemberListItem } from "../types";

import enSettings from "@modules/i18n/messages/en/settings.json";

let usersQuery: MockQueryResult<MemberListItem[]> = createMockQuery<MemberListItem[]>([]);
const deleteUser = createMockMutation();
const bulkRole = createMockMutation();
const bulkDelete = createMockMutation();
const confirmMock = vi.fn();
let isAdmin = true;

const MP3: RequestPreset = {
  bitrate: { value: 320, matching: "flexible" },
  format: { value: "mp3", matching: "flexible" },
  minUploadSpeed: 0,
  requireFreeSlot: false,
};
const FLAC_ONLY: RequestPreset = { ...MP3, format: { value: "flac", matching: "strict" } };
const household: { server: RequestPreset | null } = { server: null };

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin, currentUser: createMockUser({ id: "current" }), isLoading: false }),
}));

vi.mock("@utils/confirm", () => ({
  confirm: (...args: unknown[]) => confirmMock(...args),
}));

vi.mock("@hooks/api/queries/useUsers", () => ({
  useUsers: () => usersQuery,
}));

vi.mock("@hooks/api/mutations/users/useDeleteUser", () => ({ useDeleteUser: () => deleteUser }));
vi.mock("@hooks/api/mutations/users/useBulkUpdateRole", () => ({ useBulkUpdateRole: () => bulkRole }));
vi.mock("@hooks/api/mutations/users/useBulkDeleteUsers", () => ({ useBulkDeleteUsers: () => bulkDelete }));

const settingsQuery = vi.hoisted(() => ({
  data: { users: { requireApprovalForMembers: false }, connections: { oidc: { buttonLabel: "Authentik" } } },
  isLoading: false,
  isError: false,
}));
const approveMember = vi.hoisted(() => ({ mutate: vi.fn(), isPending: false }));
const rejectMember = vi.hoisted(() => ({ mutate: vi.fn(), isPending: false }));

vi.mock("@hooks/api/mutations/users/useMemberSignIn", () => ({
  useApproveMember: () => approveMember,
  useRejectMember: () => rejectMember,
}));
const updateUsers = vi.hoisted(() => ({ mutateAsync: vi.fn(), isPending: false }));

vi.mock("@hooks/api/queries/useSettings", () => ({
  useSettings: () => settingsQuery,
}));
vi.mock("@hooks/api/mutations/settings/useUpdateUsers", () => ({
  useUpdateUsers: () => updateUsers,
}));

vi.mock("../components/CreateLocalUserDialog", () => ({
  CreateLocalUserDialog: ({ open }: { open: boolean }) => (open ? <div data-testid="create-dialog" /> : null),
}));
vi.mock("../components/ImportPlexUsersDialog", () => ({
  ImportPlexUsersDialog: ({ open }: { open: boolean }) => (open ? <div data-testid="import-dialog" /> : null),
}));
vi.mock("../components/QuotasCard", () => ({ QuotasCard: () => <div data-testid="quotas-card" /> }));
vi.mock("../components/MembersPrivacyCard", () => ({
  MembersPrivacyCard: () => <div data-testid="privacy-card" />,
}));
vi.mock("../components/SignInCard", () => ({ SignInCard: () => <div data-testid="sign-in-card" /> }));
vi.mock("../components/OidcProviderCard", () => ({ OidcProviderCard: () => <div data-testid="oidc-card" /> }));
vi.mock("../components/MemberRequestPresetDialog", () => ({
  MemberRequestPresetDialog: ({ member, onClose }: { member: { id: string } | null; onClose: () => void }) =>
    member ? (
      <div data-testid="preset-dialog">
        {member.id}
        <button type="button" onClick={onClose}>
          close-preset
        </button>
      </div>
    ) : null,
}));
vi.mock("@hooks/api", () => ({
  useMyRequestPreset: () => ({ data: { server: household.server, effective: { preset: MP3 } } }),
  useDownloadSourcesAvailability: () => ({ data: createDownloadSourcesAvailability(["ytdlp"]) }),
}));
vi.mock("../components/EditUserDialog", () => ({
  EditUserDialog: ({ open }: { open: boolean }) => (open ? <div data-testid="edit-dialog" /> : null),
}));

import { MembersSection } from "../MembersSection";

beforeEach(() => {
  household.server = null;
  isAdmin = true;
  usersQuery = createMockQuery<MemberListItem[]>([]);
  confirmMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("MembersSection", () => {
  it("renders the admin-only notice when the user is not an admin", () => {
    isAdmin = false;
    render(<MembersSection />);
    expect(screen.getByText(enSettings.members.adminOnly)).toBeInTheDocument();
  });

  it("renders the loading state", () => {
    usersQuery = createLoadingQuery<MemberListItem[]>();
    render(<MembersSection />);
    expect(screen.getByText(enSettings.members.loading)).toBeInTheDocument();
  });

  it("renders the error state", () => {
    usersQuery = createErrorQuery<MemberListItem[]>(new Error("boom"));
    render(<MembersSection />);
    expect(screen.getByText(/boom/)).toBeInTheDocument();
  });

  it("renders the empty state when there are no members", () => {
    usersQuery = createMockQuery<MemberListItem[]>([]);
    render(<MembersSection />);
    expect(screen.getByText(enSettings.members.empty)).toBeInTheDocument();
  });

  it("renders the member rows in the table", () => {
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice" })]);
    render(<MembersSection />);
    expect(screen.getByText("alice")).toBeInTheDocument();
  });

  it("marks the Members tab and the preset button of the member whose preset downloads nothing", () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({ id: "m1", username: "alice", role: "member" }),
      createMockUser({ id: "m2", username: "bruno", role: "member", requestPreset: FLAC_ONLY }),
    ]);
    render(<MembersSection />);

    const dots = screen.getAllByRole("img", { name: enSettings.shell.tabs.attention });
    expect(dots).toHaveLength(2);
    expect(screen.getByRole("tab", { name: /Members/ })).toContainElement(dots[0]);
    expect(dots[1].parentElement).toContainElement(screen.getByLabelText("Request preset for bruno"));
    expect(screen.queryByText(enSettings.requestPreset.fit.serverTitle)).not.toBeInTheDocument();
  });

  it("warns above the list when the server preset downloads nothing, and links to where it is changed", () => {
    household.server = FLAC_ONLY;
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice", role: "member" })]);
    render(<MembersSection />);

    expect(screen.getByText(enSettings.requestPreset.fit.serverTitle)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: enSettings.requestPreset.member.editServerPreset })).toHaveAttribute(
      "href",
      "/settings/download/engine#engine.requestPreset"
    );
  });

  it("offers the download quota settings to an admin", () => {
    render(<MembersSection />);
    expect(screen.getByTestId("quotas-card")).toBeInTheDocument();
  });

  it("groups the cards under Members, Privacy and Auth tabs, opening on Members", () => {
    render(<MembersSection />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      enSettings.members.tabs.members,
      enSettings.members.tabs.privacy,
      enSettings.members.tabs.auth,
    ]);
    const [members, privacy, auth] = screen.getAllByRole("tabpanel", { hidden: true });
    expect(members).toContainElement(screen.getByTestId("quotas-card"));
    expect(privacy).toContainElement(screen.getByTestId("privacy-card"));
    expect(auth).toContainElement(screen.getByTestId("sign-in-card"));
    expect(auth).toContainElement(screen.getByTestId("oidc-card"));
    expect(members).toBeVisible();
    expect(privacy).not.toBeVisible();
    expect(auth).not.toBeVisible();
  });

  it("switches panels from the tabs and keeps the others mounted", async () => {
    render(<MembersSection />);
    await userEvent.click(screen.getByRole("tab", { name: enSettings.members.tabs.auth }));
    expect(screen.getByRole("tabpanel", { name: enSettings.members.tabs.auth })).toBeVisible();
    expect(screen.getByTestId("quotas-card")).not.toBeVisible();
  });

  it("opens the tab holding an anchor the search jumps to", async () => {
    render(<MembersSection />);
    const panel = screen.getAllByRole("tabpanel", { hidden: true })[1];
    if (panel === undefined) throw new Error("privacy panel missing");
    act(() => {
      panel.dispatchEvent(new CustomEvent(ANCHOR_REVEAL_EVENT));
    });
    expect(panel).toBeVisible();
    expect(screen.getByRole("tab", { name: enSettings.members.tabs.privacy })).toHaveAttribute("aria-selected", "true");
  });

  it("opens the create and import dialogs from the toolbar", async () => {
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice" })]);
    render(<MembersSection />);

    await userEvent.click(screen.getByRole("button", { name: enSettings.members.toolbar.createLocal }));
    expect(screen.getByTestId("create-dialog")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: enSettings.members.toolbar.importPlex }));
    expect(screen.getByTestId("import-dialog")).toBeInTheDocument();
  });

  it("shows the bulk bar and performs a bulk role change when rows are selected", async () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({ id: "m1", username: "alice" }),
      createMockUser({ id: "m2", username: "bob" }),
    ]);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText(enSettings.members.columns.selectAll));
    await userEvent.click(screen.getByRole("button", { name: enSettings.members.bulk.makeAdmin }));

    expect(bulkRole.mutate).toHaveBeenCalledWith(
      { ids: ["m1", "m2"], role: Role.enum.admin },
      expect.objectContaining({ onSuccess: expect.any(Function) })
    );
  });

  it("confirms before bulk deleting selected rows", async () => {
    confirmMock.mockResolvedValue(true);
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice" })]);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText(enSettings.members.columns.selectAll));
    await userEvent.click(screen.getByRole("button", { name: enSettings.members.bulk.delete }));

    await waitFor(() => {
      expect(bulkDelete.mutate).toHaveBeenCalledWith(
        { ids: ["m1"] },
        expect.objectContaining({ onSuccess: expect.any(Function) })
      );
    });
  });

  it("does not bulk delete when the confirmation is declined", async () => {
    confirmMock.mockResolvedValue(false);
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice" })]);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText(enSettings.members.columns.selectAll));
    await userEvent.click(screen.getByRole("button", { name: enSettings.members.bulk.delete }));

    await waitFor(() => expect(confirmMock).toHaveBeenCalled());
    expect(bulkDelete.mutate).not.toHaveBeenCalled();
  });

  it("clears the selection from the bulk bar", async () => {
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice" })]);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText(enSettings.members.columns.selectAll));
    expect(screen.getByText("1 selected")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: enSettings.members.bulk.clear }));
    expect(screen.queryByText("1 selected")).not.toBeInTheDocument();
  });

  it("confirms before deleting a single member via the row action", async () => {
    confirmMock.mockResolvedValue(true);
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice" })]);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText("Delete alice"));

    await waitFor(() => {
      expect(deleteUser.mutate).toHaveBeenCalledWith({ id: "m1" });
    });
  });

  it("opens the edit dialog from the row action", async () => {
    usersQuery = createMockQuery<MemberListItem[]>([createMockUser({ id: "m1", username: "alice" })]);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText("Edit alice"));
    expect(screen.getByTestId("edit-dialog")).toBeInTheDocument();
    expect(screen.queryByTestId("preset-dialog")).not.toBeInTheDocument();
  });

  it("opens the request preset dialog for the member whose row action was pressed, and closes it again", async () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({ id: "m1", username: "alice" }),
      createMockUser({ id: "m2", username: "bob" }),
    ]);
    render(<MembersSection />);
    expect(screen.queryByTestId("preset-dialog")).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText("Request preset for bob"));
    expect(screen.getByTestId("preset-dialog")).toHaveTextContent("m2");
    expect(screen.queryByTestId("edit-dialog")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "close-preset" }));
    expect(screen.queryByTestId("preset-dialog")).not.toBeInTheDocument();
  });

  it("lists accounts waiting for approval first, whatever the sort", () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({ id: "m1", username: "alice" }),
      createMockUser({ id: "m2", username: "zed", pendingApproval: true }),
    ]);
    render(<MembersSection />);

    const names = screen.getAllByRole("row").map((row) => row.textContent ?? "");
    const zed = names.findIndex((text) => text.includes("zed"));
    const alice = names.findIndex((text) => text.includes("alice"));
    expect(zed).toBeGreaterThan(-1);
    expect(zed).toBeLessThan(alice);
    expect(screen.getByText(enSettings.members.pending.badge)).toBeInTheDocument();
  });

  it("approves a waiting account from its row", async () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({ id: "m2", username: "zed", pendingApproval: true }),
    ]);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText("Approve zed"));

    expect(approveMember.mutate).toHaveBeenCalledWith({ id: "m2" });
  });

  it("rejects a waiting account only after confirming", async () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({ id: "m2", username: "zed", pendingApproval: true }),
    ]);
    confirmMock.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(<MembersSection />);

    await userEvent.click(screen.getByLabelText("Reject zed"));
    await waitFor(() => expect(confirmMock).toHaveBeenCalledTimes(1));
    expect(rejectMember.mutate).not.toHaveBeenCalled();

    await userEvent.click(screen.getByLabelText("Reject zed"));
    await waitFor(() => expect(rejectMember.mutate).toHaveBeenCalledWith({ id: "m2" }));
  });

  it("says what each member signs in with, naming the provider as the server labels it", () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({
        id: "m1",
        username: "alice",
        hasPassword: true,
        signInIdentities: [
          { id: "i1", provider: "oidc", displayName: "alice@auth" },
          { id: "i2", provider: "jellyfin", displayName: "alice" },
        ],
      }),
    ]);
    render(<MembersSection />);

    expect(screen.getByText(enSettings.members.columns.signsInWith)).toBeInTheDocument();
    expect(screen.getByText(enSettings.members.signsIn.password)).toBeInTheDocument();
    expect(screen.getByText("Authentik")).toBeInTheDocument();
    expect(screen.getByText(enSettings.members.signsIn.jellyfin)).toBeInTheDocument();
  });

  it("offers no request preset on an admin's row, since only members are bound by one", () => {
    usersQuery = createMockQuery<MemberListItem[]>([
      createMockUser({ id: "m1", username: "alice" }),
      createMockUser({ id: "a1", username: "root", role: Role.enum.admin }),
    ]);
    render(<MembersSection />);

    expect(screen.getByLabelText("Request preset for alice")).toBeInTheDocument();
    expect(screen.queryByLabelText("Request preset for root")).not.toBeInTheDocument();
  });
});
