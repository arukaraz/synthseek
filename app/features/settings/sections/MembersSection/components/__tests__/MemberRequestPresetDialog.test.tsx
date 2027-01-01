import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RequestPreset } from "@features/search/components/ConfigRequestModal/types";
import { createDownloadSourcesAvailability } from "@test/factories";
import { createMockUser } from "@test/mocks/feature-hooks.mock";
import { renderWithProviders, screen } from "@test/test-utils";

import { MemberRequestPresetDialog } from "../MemberRequestPresetDialog";

const FACTORY: RequestPreset = {
  bitrate: { value: 320, matching: "flexible" },
  format: { value: "mp3", matching: "flexible" },
  minUploadSpeed: 0,
  requireFreeSlot: false,
};

const OWN: RequestPreset = { ...FACTORY, bitrate: { value: 256, matching: "strict" } };

const FLAC_ONLY: RequestPreset = { ...FACTORY, format: { value: "flac", matching: "strict" } };
const PEERS = createDownloadSourcesAvailability(["slskd"]);
const WITHOUT_FLAC = createDownloadSourcesAvailability(["ytdlp"]);
const household: { server: RequestPreset | null; availability: typeof PEERS } = { server: null, availability: PEERS };

const state = vi.hoisted(() => {
  const memberPreset: { current: RequestPreset | null | undefined } = { current: undefined };
  return { memberPreset, failed: { current: false }, mutate: vi.fn(), lastUserId: { current: "" } };
});

vi.mock("@hooks/api", () => ({
  useMemberRequestPreset: (userId: string | null) => {
    state.lastUserId.current = userId ?? "";
    return { data: state.memberPreset.current, isError: state.failed.current };
  },
  useMyRequestPreset: () => ({ data: { server: household.server, factory: FACTORY }, isError: false }),
  useSetMemberRequestPreset: () => ({ mutate: state.mutate, isPending: false }),
  useDownloadSourcesAvailability: () => ({ data: household.availability, isPending: false }),
}));

const member = { ...createMockUser({ id: "u-7", username: "sofia", role: "member" }), isOwner: false };

beforeEach(() => {
  state.mutate.mockReset();
  state.memberPreset.current = undefined;
  state.failed.current = false;
  household.server = null;
  household.availability = PEERS;
});

describe("MemberRequestPresetDialog", () => {
  it("renders nothing without a member", () => {
    renderWithProviders(<MemberRequestPresetDialog member={null} onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("waits for the member's preset before offering to save", () => {
    renderWithProviders(<MemberRequestPresetDialog member={member} onClose={vi.fn()} />);

    expect(screen.getByText("Loading settings…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("says so when the member's preset cannot be loaded, instead of loading forever", () => {
    state.failed.current = true;
    renderWithProviders(<MemberRequestPresetDialog member={member} onClose={vi.fn()} />);

    expect(screen.getByText("This member's request preset could not be loaded. Try again later.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("opens on the member's own preset and saves the change for that member", async () => {
    state.memberPreset.current = OWN;
    const onClose = vi.fn();
    const { user } = renderWithProviders(<MemberRequestPresetDialog member={member} onClose={onClose} />);

    expect(state.lastUserId.current).toBe("u-7");
    expect(screen.getByRole("radio", { name: "Their own" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("radio", { name: "Follow the server" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(state.mutate).toHaveBeenCalledWith({ userId: "u-7", preset: null }, { onSuccess: onClose });
  });

  it("says what following means when the server has no preset, and links to where one is chosen", () => {
    state.memberPreset.current = null;
    renderWithProviders(<MemberRequestPresetDialog member={member} onClose={vi.fn()} />);

    expect(screen.getByText("Using their last request's settings, or the defaults:")).toBeInTheDocument();
    expect(screen.getByText(/MP3 320 kbps/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pick one preset for the whole server" })).toHaveAttribute(
      "href",
      "/settings/download/engine#engine.requestPreset"
    );
  });

  it("stops the admin from saving a member's own preset that downloads nothing", () => {
    household.availability = WITHOUT_FLAC;
    state.memberPreset.current = FLAC_ONLY;
    renderWithProviders(<MemberRequestPresetDialog member={member} onClose={vi.fn()} />);

    expect(screen.getByText("YouTube doesn't have FLAC files")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("warns that following a server preset that downloads nothing leaves the member without downloads, and allows it", () => {
    household.availability = WITHOUT_FLAC;
    household.server = FLAC_ONLY;
    state.memberPreset.current = null;
    renderWithProviders(<MemberRequestPresetDialog member={member} onClose={vi.fn()} />);

    expect(
      screen.getByText("This member's requests ask for FLAC only, so nothing would download.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });

  it("keeps the explanation behind the info icon beside the title", () => {
    state.memberPreset.current = null;
    renderWithProviders(<MemberRequestPresetDialog member={member} onClose={vi.fn()} />);

    expect(screen.getByRole("button", { name: "More information" })).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
      "What this member's requests use. Members can't change it themselves."
    );
  });
});
