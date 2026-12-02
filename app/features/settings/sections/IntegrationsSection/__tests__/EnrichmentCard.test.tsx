import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";

import enSettings from "@modules/i18n/messages/en/settings.json";

import { createMockMutation } from "@test/mocks/trpc.mock";
import { SECRET_SENTINEL } from "../../../components/constants";
import type { ConnectionsEnrichment } from "../types";

const update = createMockMutation();

const reveal = vi.hoisted(() => vi.fn());

vi.mock("@hooks/api/mutations/settings/useUpdateConnections", () => ({
  useUpdateConnectionsEnrichment: () => update,
}));

vi.mock("@hooks/api/mutations/settings/useRevealSecret", () => ({ useRevealSettingsSecret: () => reveal }));

const acoustidStatus = vi.hoisted(() => ({ data: undefined as unknown }));
vi.mock("@hooks/api/queries/useAcoustidStatus", () => ({ useAcoustidStatus: () => acoustidStatus }));

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/settings/metadata", useRouter: () => router }));

import { EnrichmentCard } from "../EnrichmentCard";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const initial: ConnectionsEnrichment = {
  lastfmApiKey: "",
  lastfmApiSecret: "",
  fanartApiKey: "",
  songlinkApiKey: "",
  acoustidApiKey: "",
  acoustidUserKey: "",
  musicbrainzEmail: "",
  discogsToken: "",
  ticketmasterApiKey: "",
};

function secretInputFor(label: string): HTMLInputElement {
  const input = screen.getByText(label).closest("[data-anchor-target]")?.querySelector("input");
  if (!input) throw new Error(`no secret input under the field labelled ${label}`);
  return input;
}

function fieldLabelled(label: string): HTMLElement {
  const field = screen.getByText(label).closest<HTMLElement>("[data-anchor-target]");
  if (!field) throw new Error(`no field labelled ${label}`);
  return field;
}

function acoustidKeyField(): HTMLElement {
  return fieldLabelled("AcoustID user key");
}

describe("EnrichmentCard", () => {
  it("groups AcoustID first, then Last.fm, then the other services, split by dividers", () => {
    render(<EnrichmentCard initial={initial} />);

    const order = ["AcoustID", "AcoustID API key", "Last.fm", "Last.fm API key", "Other services", "FanART API key"];
    const nodes = order.map((text) => screen.getByText(text, { exact: true }));
    nodes.slice(1).forEach((node, index) => {
      expect(nodes[index].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
    expect(screen.getAllByRole("separator")).toHaveLength(2);
  });

  it("leaves the AcoustID API key unflagged while a user key is needed soon", () => {
    acoustidStatus.data = {
      configured: true,
      status: "healthy",
      message: "soon",
      messageCode: "ACOUSTID_USER_KEY_SOON",
      messageParams: { date: "2027-01-01" },
    };

    render(<EnrichmentCard initial={initial} />);

    expect(within(fieldLabelled("AcoustID API key")).queryByRole("button", { name: "View details" })).toBeNull();
    acoustidStatus.data = undefined;
  });

  it("flags beside the AcoustID user key that it is needed soon, and links to System status", async () => {
    acoustidStatus.data = {
      configured: true,
      status: "healthy",
      message: "soon",
      messageCode: "ACOUSTID_USER_KEY_SOON",
      messageParams: { date: "2027-01-01" },
    };

    render(<EnrichmentCard initial={initial} />);

    const field = acoustidKeyField();
    const icon = within(field).getByRole("button", { name: "AcoustID needs a user key soon" });
    expect(icon.className).toContain("warning");
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText(/User key not set/)).toBeNull();
    await userEvent.click(within(field).getByRole("button", { name: "View details" }));
    expect(router.push).toHaveBeenCalledWith("/settings/maintenance/status");
    acoustidStatus.data = undefined;
  });

  it("flags a refused user key as a problem beside the AcoustID user key", () => {
    acoustidStatus.data = {
      configured: true,
      status: "unhealthy",
      message: "refused",
      messageCode: "ACOUSTID_USER_KEY_REFUSED",
      messageParams: { code: "6" },
    };

    render(<EnrichmentCard initial={initial} />);

    const icon = within(acoustidKeyField()).getByRole("button", { name: "AcoustID refuses the user key" });
    expect(icon.className).toContain("destructive");
    acoustidStatus.data = undefined;
  });

  it("shows nothing beside the AcoustID user key while AcoustID is ready", () => {
    acoustidStatus.data = { configured: true, status: "healthy", message: "ready", messageCode: "ACOUSTID_READY" };

    render(<EnrichmentCard initial={initial} />);

    expect(within(acoustidKeyField()).queryByRole("button", { name: "View details" })).toBeNull();
    acoustidStatus.data = undefined;
  });

  it("asks for each saved key by its own field when its eye is clicked", async () => {
    reveal.mockResolvedValue("real");
    render(
      <EnrichmentCard
        initial={{
          ...initial,
          fanartApiKey: SECRET_SENTINEL,
          acoustidApiKey: SECRET_SENTINEL,
          acoustidUserKey: SECRET_SENTINEL,
          lastfmApiKey: SECRET_SENTINEL,
          lastfmApiSecret: SECRET_SENTINEL,
          songlinkApiKey: SECRET_SENTINEL,
          discogsToken: SECRET_SENTINEL,
          ticketmasterApiKey: SECRET_SENTINEL,
        }}
      />
    );

    for (const eye of screen.getAllByLabelText(enSettings.shell.secretInput.reveal)) await userEvent.click(eye);

    expect(reveal.mock.calls.map(([ref]) => ref)).toEqual([
      { section: "connections.enrichment", field: "acoustidApiKey" },
      { section: "connections.enrichment", field: "acoustidUserKey" },
      { section: "connections.enrichment", field: "lastfmApiKey" },
      { section: "connections.enrichment", field: "lastfmApiSecret" },
      { section: "connections.enrichment", field: "fanartApiKey" },
      { section: "connections.enrichment", field: "songlinkApiKey" },
      { section: "connections.enrichment", field: "discogsToken" },
      { section: "connections.enrichment", field: "ticketmasterApiKey" },
    ]);
  });

  it("renders the enrichment card title", () => {
    render(<EnrichmentCard initial={initial} />);
    expect(screen.getByText(enSettings.metadata.enrichment.title)).toBeInTheDocument();
  });

  it("keeps the save bar hidden while the form is pristine", () => {
    render(<EnrichmentCard initial={initial} />);
    expect(screen.queryByRole("button", { name: enSettings.shell.saveBar.save })).not.toBeInTheDocument();
  });

  it("saves the edited musicbrainz email", async () => {
    render(<EnrichmentCard initial={initial} />);

    await userEvent.type(
      screen.getByPlaceholderText(enSettings.metadata.enrichment.musicbrainzEmail.placeholder),
      "me@example.com"
    );
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(update.mutateAsync).toHaveBeenCalledWith({ ...initial, musicbrainzEmail: "me@example.com" });
    });
  });

  it("carries the Last.fm key and secret and saves them with the rest of the enrichment settings", async () => {
    render(<EnrichmentCard initial={initial} />);

    await userEvent.type(secretInputFor(enSettings.metadata.enrichment.lastfmKey.label), "lfm-key");
    await userEvent.type(secretInputFor(enSettings.metadata.enrichment.lastfmSecret.label), "lfm-secret");
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(update.mutateAsync).toHaveBeenCalledWith({
        ...initial,
        lastfmApiKey: "lfm-key",
        lastfmApiSecret: "lfm-secret",
      });
    });
  });

  it("carries the Songlink key and saves it with the rest of the enrichment settings", async () => {
    render(<EnrichmentCard initial={initial} />);

    await userEvent.type(secretInputFor(enSettings.metadata.enrichment.songlinkKey.label), "song-key");
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(update.mutateAsync).toHaveBeenCalledWith({ ...initial, songlinkApiKey: "song-key" });
    });
  });

  it("carries the Discogs token and saves it with the rest of the enrichment settings", async () => {
    render(<EnrichmentCard initial={initial} />);

    const discogsInput = secretInputFor(enSettings.metadata.enrichment.discogsToken.label);
    expect(discogsInput).toHaveAttribute("type", "password");
    await userEvent.type(discogsInput, "dg-token");
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(update.mutateAsync).toHaveBeenCalledWith({ ...initial, discogsToken: "dg-token" });
    });
  });

  it("reverts the draft when cancel is pressed", async () => {
    render(<EnrichmentCard initial={initial} />);

    await userEvent.type(
      screen.getByPlaceholderText(enSettings.metadata.enrichment.musicbrainzEmail.placeholder),
      "x@y.z"
    );
    expect(screen.getByRole("button", { name: enSettings.shell.saveBar.save })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.cancel }));

    expect(screen.queryByRole("button", { name: enSettings.shell.saveBar.save })).not.toBeInTheDocument();
  });
});
