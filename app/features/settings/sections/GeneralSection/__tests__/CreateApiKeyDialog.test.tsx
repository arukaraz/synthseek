import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createMockMutation } from "@test/mocks/trpc.mock";
import type { CreatedApiKey } from "../types";

const create = createMockMutation();

vi.mock("@hooks/api/mutations/api-keys/useCreateApiKey", () => ({
  useCreateApiKey: () => create,
}));

const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (msg: string) => toastSuccess(msg),
    error: (msg: string) => toastError(msg),
  },
}));

const auth = vi.hoisted(() => ({ isAdmin: false }));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => auth,
}));

import { CreateApiKeyDialog } from "../CreateApiKeyDialog";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const created: CreatedApiKey = {
  id: "key-1",
  name: "Claude Desktop",
  prefix: "sk-secr",
  token: "sk-secret-token",
  scopes: ["mcp"],
  created_at: new Date("2024-01-01T00:00:00Z"),
};

const scopeLabels = enSettings.api.scopes;

async function nameAndPick(name: string, ...labels: string[]) {
  await userEvent.type(screen.getByLabelText(enSettings.api.create.nameAriaLabel), name);
  for (const label of labels) {
    await userEvent.click(screen.getByRole("checkbox", { name: (accessibleName) => accessibleName.startsWith(label) }));
  }
}

describe("CreateApiKeyDialog", () => {
  it("renders nothing visible when closed", () => {
    render(<CreateApiKeyDialog open={false} onOpenChange={vi.fn()} />);

    expect(screen.queryByText(enSettings.api.create.title)).not.toBeInTheDocument();
  });

  it("offers a member every scope but the admin ones, with none ticked", () => {
    auth.isAdmin = false;
    render(<CreateApiKeyDialog open onOpenChange={vi.fn()} />);

    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(14);
    for (const box of boxes) expect(box).not.toBeChecked();
    expect(screen.queryByText(scopeLabels.adminRead.label)).not.toBeInTheDocument();
    expect(screen.queryByText(scopeLabels.adminWrite.label)).not.toBeInTheDocument();
  });

  it("offers an admin the admin scopes too", () => {
    auth.isAdmin = true;
    render(<CreateApiKeyDialog open onOpenChange={vi.fn()} />);

    expect(screen.getAllByRole("checkbox")).toHaveLength(16);
    expect(screen.getByText(scopeLabels.adminRead.label)).toBeInTheDocument();
    expect(screen.getByText(scopeLabels.adminWrite.label)).toBeInTheDocument();
    auth.isAdmin = false;
  });

  it("keeps the submit button disabled until a name is entered and a scope is ticked", async () => {
    render(<CreateApiKeyDialog open onOpenChange={vi.fn()} />);

    const submit = screen.getByRole("button", { name: enSettings.api.create.create });
    expect(submit).toBeDisabled();

    await userEvent.type(screen.getByLabelText(enSettings.api.create.nameAriaLabel), "My key");
    expect(submit).toBeDisabled();

    await userEvent.click(
      screen.getByRole("checkbox", { name: (name) => name.startsWith(scopeLabels.libraryRead.label) })
    );
    expect(submit).toBeEnabled();

    await userEvent.click(
      screen.getByRole("checkbox", { name: (name) => name.startsWith(scopeLabels.libraryRead.label) })
    );
    expect(submit).toBeDisabled();
  });

  it("submits a trimmed name and the ticked scopes through the create mutation", async () => {
    render(<CreateApiKeyDialog open onOpenChange={vi.fn()} />);

    await nameAndPick("  Spaced  ", scopeLabels.requestsWrite.label, scopeLabels.assistant.label);
    await userEvent.click(screen.getByRole("button", { name: enSettings.api.create.create }));

    expect(create.mutate).toHaveBeenCalledWith(
      { name: "Spaced", scopes: ["requests:write", "mcp"] },
      expect.any(Object)
    );
  });

  it("does not call the mutation when the form is submitted without a name", () => {
    render(<CreateApiKeyDialog open onOpenChange={vi.fn()} />);

    const input = screen.getByLabelText(enSettings.api.create.nameAriaLabel);
    const form = input.closest("form");
    expect(form).not.toBeNull();
    if (form) fireEvent.submit(form);

    expect(create.mutate).not.toHaveBeenCalled();
  });

  it("reveals the token after a successful create and copies it", async () => {
    create.mutate.mockImplementation(
      (_input: { name: string }, opts?: { onSuccess?: (result: CreatedApiKey) => void }) => {
        opts?.onSuccess?.(created);
      }
    );
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<CreateApiKeyDialog open onOpenChange={vi.fn()} />);

    await nameAndPick("My key", scopeLabels.assistant.label);
    await userEvent.click(screen.getByRole("button", { name: enSettings.api.create.create }));

    expect(screen.getByText(enSettings.api.create.revealTitle)).toBeInTheDocument();
    expect(screen.getByText("sk-secret-token")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: enSettings.api.create.copy }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("sk-secret-token");
      expect(toastSuccess).toHaveBeenCalledWith(enSettings.api.create.copied);
    });
  });

  it("surfaces a copy failure toast when the clipboard rejects", async () => {
    create.mutate.mockImplementation(
      (_input: { name: string }, opts?: { onSuccess?: (result: CreatedApiKey) => void }) => {
        opts?.onSuccess?.(created);
      }
    );
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });

    render(<CreateApiKeyDialog open onOpenChange={vi.fn()} />);

    await nameAndPick("My key", scopeLabels.assistant.label);
    await userEvent.click(screen.getByRole("button", { name: enSettings.api.create.create }));
    await userEvent.click(screen.getByRole("button", { name: enSettings.api.create.copy }));

    await waitFor(() => {
      expect(toastError).toHaveBeenCalledWith(enSettings.api.create.copyFailed);
    });
  });

  it("resets state and reports close when done is pressed", async () => {
    create.mutate.mockImplementation(
      (_input: { name: string }, opts?: { onSuccess?: (result: CreatedApiKey) => void }) => {
        opts?.onSuccess?.(created);
      }
    );
    const onOpenChange = vi.fn();
    render(<CreateApiKeyDialog open onOpenChange={onOpenChange} />);

    await nameAndPick("My key", scopeLabels.assistant.label);
    await userEvent.click(screen.getByRole("button", { name: enSettings.api.create.create }));
    await userEvent.click(screen.getByRole("button", { name: enSettings.api.create.done }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes through the dialog dismissal path when escape is pressed", async () => {
    const onOpenChange = vi.fn();
    render(<CreateApiKeyDialog open onOpenChange={onOpenChange} />);

    await userEvent.keyboard("{Escape}");

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("ignores dialog open transitions that are not a dismissal", async () => {
    const onOpenChange = vi.fn();
    render(<CreateApiKeyDialog open onOpenChange={onOpenChange} />);

    await userEvent.type(screen.getByLabelText(enSettings.api.create.nameAriaLabel), "Keep open");

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
