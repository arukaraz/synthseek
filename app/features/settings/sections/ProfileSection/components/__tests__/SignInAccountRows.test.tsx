import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import "@test/mocks/next.mock";
import { mockRouter, resetNextMocks } from "@test/mocks/next.mock";
import i18n from "@modules/i18n";
import enErrors from "@modules/i18n/messages/en/errors.json";
import enSettings from "@modules/i18n/messages/en/settings.json";

interface Identity {
  id: string;
  provider: "plex" | "jellyfin" | "oidc";
  username: string | null;
  email: string | null;
  createdAt: Date;
  lastUsedAt: Date | null;
}

const api = vi.hoisted(() => ({
  identities: [] as Identity[],
  hasPassword: true,
  methods: [] as { id: string; label: string }[],
  servers: [] as { server: string }[],
  linkOidc: vi.fn(),
  unlink: vi.fn(),
  confirm: vi.fn(),
}));

vi.mock("@hooks/api/queries/useSignInIdentities", () => ({
  useSignInIdentities: () => ({ data: { identities: api.identities, hasPassword: api.hasPassword } }),
}));

vi.mock("@hooks/api/queries/useSignInMethods", () => ({
  useSignInMethods: () => ({ data: { methods: api.methods } }),
}));

vi.mock("@hooks/api", () => ({
  usePlaybackSourceAccounts: () => ({ data: api.servers }),
}));

vi.mock("@hooks/api/mutations/auth/useOidcFlow", () => ({
  useOidcLinkStart: () => ({ mutate: api.linkOidc, isPending: false, isSuccess: false }),
}));

vi.mock("@hooks/api/mutations/auth/useSignInIdentityMutations", () => ({
  useUnlinkIdentity: () => ({ mutate: api.unlink, isPending: false, error: null }),
}));

vi.mock("@utils/confirm", () => ({
  confirm: (...args: unknown[]) => api.confirm(...args),
}));

vi.mock("../LinkJellyfinDialog", () => ({
  LinkJellyfinDialog: ({ open }: { open: boolean }) => (open ? <div data-testid="jellyfin-dialog" /> : null),
}));

import { SignInAccountRows } from "../SignInAccountRows";

const copy = enSettings.profile.signIn;
const sso = { id: "oidc", label: "Authentik" };
const SERVICES = "/settings/connections/services";

function identity(provider: Identity["provider"], id: string = provider): Identity {
  return { id, provider, username: `${provider}-ana`, email: null, createdAt: new Date(), lastUsedAt: null };
}

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

beforeEach(() => {
  resetNextMocks();
  api.identities = [];
  api.hasPassword = true;
  api.methods = [];
  api.servers = [];
  api.confirm.mockResolvedValue(true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  window.history.replaceState({}, "", "/");
});

describe("SignInAccountRows", () => {
  it("names each row by what it signs in with and shows who it is linked as", () => {
    api.methods = [sso];
    api.identities = [identity("oidc")];

    render(<SignInAccountRows />);

    expect(screen.getByText("Sign in with Authentik")).toBeInTheDocument();
    expect(screen.getByText("Linked as oidc-ana")).toBeInTheDocument();
    expect(screen.queryByText("Sign in with Jellyfin")).not.toBeInTheDocument();
  });

  it("links the provider through the server, coming back to the Services page", async () => {
    api.methods = [sso];

    render(<SignInAccountRows />);
    expect(screen.getByText(copy.notLinked)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Link Authentik" }));

    expect(api.linkOidc).toHaveBeenCalledWith({ returnTo: SERVICES });
  });

  it("draws nothing when the server offers no provider and nothing is linked", () => {
    const { container } = render(<SignInAccountRows />);

    expect(container).toBeEmptyDOMElement();
  });

  it("opens the Jellyfin link form when Jellyfin is connected to the server", async () => {
    api.servers = [{ server: "jellyfin" }];

    render(<SignInAccountRows />);
    expect(screen.getByText("Sign in with Jellyfin")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Link Jellyfin" }));

    expect(screen.getByTestId("jellyfin-dialog")).toBeInTheDocument();
  });

  it("keeps the row of a linked Jellyfin account after Jellyfin stops being offered, so it can be unlinked", async () => {
    api.identities = [identity("jellyfin", "j1")];

    render(<SignInAccountRows />);
    await userEvent.click(screen.getByRole("button", { name: "Unlink Jellyfin" }));

    await waitFor(() => expect(api.unlink).toHaveBeenCalledWith({ identityId: "j1" }));
  });

  it("keeps the row of a linked single sign-on account after the provider is switched off, so it can be unlinked", async () => {
    api.identities = [identity("oidc", "o1")];
    const fallback = enSettings.members.signsIn.oidcFallback;

    render(<SignInAccountRows />);
    await userEvent.click(screen.getByRole("button", { name: `Unlink ${fallback}` }));

    await waitFor(() => expect(api.unlink).toHaveBeenCalledWith({ identityId: "o1" }));
  });

  it("does not offer the Jellyfin sign-in to an account linked to another server only", () => {
    api.servers = [{ server: "plex" }, { server: "navidrome" }];

    const { container } = render(<SignInAccountRows />);

    expect(container).toBeEmptyDOMElement();
  });

  it("unlinks an outside account after confirming", async () => {
    api.methods = [sso];
    api.identities = [identity("oidc", "i1")];

    render(<SignInAccountRows />);
    await userEvent.click(screen.getByRole("button", { name: "Unlink Authentik" }));

    await waitFor(() => expect(api.unlink).toHaveBeenCalledWith({ identityId: "i1" }));
  });

  it("leaves an account linked when the confirmation is declined", async () => {
    api.methods = [sso];
    api.identities = [identity("oidc", "i1")];
    api.confirm.mockResolvedValue(false);

    render(<SignInAccountRows />);
    await userEvent.click(screen.getByRole("button", { name: "Unlink Authentik" }));

    await waitFor(() => expect(api.confirm).toHaveBeenCalledTimes(1));
    expect(api.unlink).not.toHaveBeenCalled();
  });

  it("refuses to remove the last way in and explains it", () => {
    api.methods = [sso];
    api.hasPassword = false;
    api.identities = [identity("oidc")];

    render(<SignInAccountRows />);

    expect(screen.queryByRole("button", { name: "Unlink Authentik" })).not.toBeInTheDocument();
    expect(screen.getByText(copy.lastWayIn)).toBeInTheDocument();
  });

  it("does not call a Plex-only account's missing rows its last way in", () => {
    api.methods = [sso];
    api.hasPassword = false;
    api.identities = [identity("plex")];

    render(<SignInAccountRows />);

    expect(screen.queryByText(copy.lastWayIn)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Link Authentik" })).toBeInTheDocument();
  });

  it("confirms a link made at the provider, once, and cleans the address", () => {
    window.history.replaceState({}, "", `${SERVICES}?linked=oidc`);
    api.methods = [sso];
    api.identities = [identity("oidc")];

    render(<SignInAccountRows />);

    expect(screen.getByText("Authentik is linked. You can sign in with it now.")).toBeInTheDocument();
    expect(mockRouter.replace).toHaveBeenCalledWith(SERVICES, { scroll: false });
  });

  it("explains a link the provider sent back with an error, even with no provider row to show", () => {
    window.history.replaceState({}, "", `${SERVICES}?error=OIDC_ALREADY_LINKED`);

    render(<SignInAccountRows />);

    expect(screen.getByText(enErrors.OIDC_ALREADY_LINKED.title)).toBeInTheDocument();
    expect(mockRouter.replace).toHaveBeenCalledWith(SERVICES, { scroll: false });
  });

  it("carries the anchor the settings search points at", () => {
    api.methods = [sso];

    const { container } = render(<SignInAccountRows />);

    expect(container.querySelector('[data-anchor-target="signIn"]')).not.toBeNull();
  });
});
