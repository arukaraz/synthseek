import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DownloadSourceKey } from "@api/__generated__/types";
import type { RequestPreset } from "@features/search/components/ConfigRequestModal/types";
import { createDownloadSourcesAvailability } from "@test/factories";
import { createMockUser } from "@test/mocks/feature-hooks.mock";

import { usePresetAttention } from "../usePresetAttention";

const MP3: RequestPreset = {
  bitrate: { value: 320, matching: "flexible" },
  format: { value: "mp3", matching: "flexible" },
  minUploadSpeed: 0,
  requireFreeSlot: false,
};

const FLAC_ONLY: RequestPreset = { ...MP3, format: { value: "flac", matching: "strict" } };
const FLAC_OR_LOSSY: RequestPreset = { ...MP3, format: { value: "flac", matching: "flexible" } };

const state = vi.hoisted(() => ({
  isAdmin: true,
  effective: null as unknown,
  server: null as unknown,
  sources: [] as string[],
  members: [] as unknown[],
  usersAsked: vi.fn(),
}));

vi.mock("@modules/providers/AuthProvider", () => ({ useAuthContext: () => ({ isAdmin: state.isAdmin }) }));

vi.mock("@hooks/api", () => ({
  useMyRequestPreset: () => ({ data: { server: state.server, effective: { preset: state.effective } } }),
  useDownloadSourcesAvailability: () => ({
    data: createDownloadSourcesAvailability(state.sources as DownloadSourceKey[]),
  }),
}));

vi.mock("@hooks/api/queries/useUsers", () => ({
  useUsers: (options: { enabled: boolean }) => {
    state.usersAsked(options.enabled);
    return { data: options.enabled ? state.members : undefined };
  },
}));

const member = (overrides: Parameters<typeof createMockUser>[0] = {}) =>
  createMockUser({ role: "member", requestPreset: null, ...overrides });

function attention() {
  const { own, server, members } = renderHook(() => usePresetAttention()).result.current;
  return { own, server, members };
}

beforeEach(() => {
  state.isAdmin = true;
  state.effective = MP3;
  state.server = null;
  state.sources = ["ytdlp"];
  state.members = [];
  state.usersAsked.mockReset();
});

describe("usePresetAttention", () => {
  it("asks for nothing while every preset can download", () => {
    state.server = FLAC_OR_LOSSY;
    state.members = [member(), member({ requestPreset: FLAC_OR_LOSSY })];

    expect(attention()).toEqual({ own: false, server: false, members: false });
  });

  it("marks the viewer's own page when the preset they end up with downloads nothing", () => {
    state.effective = FLAC_ONLY;

    expect(attention()).toEqual({ own: true, server: false, members: false });
  });

  it("marks the server preset and the members page when the server preset downloads nothing", () => {
    state.server = FLAC_ONLY;

    expect(attention()).toEqual({ own: false, server: true, members: true });
  });

  it("marks only the server preset when it fails for single songs alone and no member follows it", () => {
    state.sources = ["ytdlp", "usenet"];
    state.server = FLAC_ONLY;

    expect(attention()).toEqual({ own: false, server: true, members: false });
  });

  it("marks the members page for one member whose own preset downloads nothing", () => {
    state.members = [member(), member({ requestPreset: FLAC_ONLY })];

    expect(attention()).toEqual({ own: false, server: false, members: true });
  });

  it("lets a member's own preset stand in for a server preset that downloads nothing", () => {
    state.server = FLAC_ONLY;
    const { memberNeedsAttention } = renderHook(() => usePresetAttention()).result.current;

    expect(memberNeedsAttention(member())).toBe(true);
    expect(memberNeedsAttention(member({ requestPreset: MP3 }))).toBe(false);
  });

  it("leaves out an account waiting for approval and a role that edits its own preset", () => {
    state.members = [
      member({ requestPreset: FLAC_ONLY, pendingApproval: true }),
      member({ requestPreset: FLAC_ONLY, role: "trusted" }),
    ];

    expect(attention().members).toBe(false);
  });

  it("neither asks for the members nor points at the server preset for someone who is not an admin", () => {
    state.isAdmin = false;
    state.server = FLAC_ONLY;
    state.effective = FLAC_ONLY;
    state.members = [member({ requestPreset: FLAC_ONLY })];

    expect(attention()).toEqual({ own: true, server: false, members: false });
    expect(state.usersAsked).not.toHaveBeenCalledWith(true);
  });
});
