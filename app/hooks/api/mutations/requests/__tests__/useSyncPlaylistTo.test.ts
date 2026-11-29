import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import i18n from "@modules/i18n";
import enMutations from "@modules/i18n/messages/en/mutations.json";

interface SyncOutcome {
  success: boolean;
  waiting: number;
  addedLater: boolean;
}

interface SyncVariables {
  playlistId: string;
  server: string;
}

interface MutationOptions {
  onSuccess?: (data: SyncOutcome, variables: SyncVariables) => void;
  onError?: (error: { message?: string }) => void;
}

const spies = vi.hoisted(() => {
  const captured: { options?: MutationOptions } = {};
  return { success: vi.fn(), errorToast: vi.fn(), captured };
});

vi.mock("@utils/trpc", () => ({
  trpc: {
    requests: {
      syncPlaylistTo: {
        useMutation: (options: MutationOptions) => {
          spies.captured.options = options;
          return { mutate: vi.fn(), isPending: false };
        },
      },
    },
  },
}));

vi.mock("@modules/errors", () => ({ errorToast: spies.errorToast }));

vi.mock("sonner", () => ({ toast: { success: spies.success } }));

import { useSyncPlaylistTo } from "../useSyncPlaylistTo";

function settle(waiting: number, addedLater = true, server = "navidrome"): void {
  renderHook(() => useSyncPlaylistTo());
  spies.captured.options?.onSuccess?.({ success: true, waiting, addedLater }, { playlistId: "pl1", server });
}

beforeAll(() => {
  i18n.addResourceBundle("en", "mutations", enMutations, true, true);
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useSyncPlaylistTo", () => {
  it("says the playlist is synced, and nothing more, when the server holds every song", () => {
    settle(0);

    expect(spies.success).toHaveBeenCalledTimes(1);
    expect(spies.success).toHaveBeenCalledWith("Playlist synced to Navidrome");
  });

  it("says how many songs the server does not hold yet", () => {
    settle(3);

    expect(spies.success).toHaveBeenCalledWith("Playlist synced to Navidrome", {
      description: "3 songs are not on Navidrome yet. They are added once Navidrome finds them.",
    });
  });

  it("words a single missing song in the singular", () => {
    settle(1);

    expect(spies.success).toHaveBeenCalledWith("Playlist synced to Navidrome", {
      description: "1 song is not on Navidrome yet. It is added once Navidrome finds it.",
    });
  });

  it("asks to sync again when the server adds nothing on its own later", () => {
    settle(3, false, "plex");

    expect(spies.success).toHaveBeenCalledWith("Playlist synced to Plex", {
      description: "3 songs are not on Plex yet. Sync again once Plex has them.",
    });
  });

  it("words a single song the server will not add later in the singular", () => {
    settle(1, false, "plex");

    expect(spies.success).toHaveBeenCalledWith("Playlist synced to Plex", {
      description: "1 song is not on Plex yet. Sync again once Plex has it.",
    });
  });

  it("reports a failed sync through the shared error toast", () => {
    renderHook(() => useSyncPlaylistTo());
    const failure = { message: "boom" };

    spies.captured.options?.onError?.(failure);

    expect(spies.errorToast).toHaveBeenCalledWith(failure, "requests.syncPlaylistToFailed");
    expect(spies.success).not.toHaveBeenCalled();
  });
});
