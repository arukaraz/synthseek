import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_PLAYLIST_SET } from "@features/discover/constants";
import type { PlaylistDetail, PlaylistSmartDefinition } from "@hooks/api/queries/playlists/types";
import type { PlaylistSetQuery } from "@hooks/api/queries/widgets/types";
import { createSetGrammar } from "@test/factories";
import { renderWithProviders, screen, userEvent, within } from "@test/test-utils";

import { SmartPlaylistWorkshop } from "../SmartPlaylistWorkshop";

const spies = vi.hoisted(() => ({
  update: vi.fn(),
  keep: vi.fn(),
  saveVersion: vi.fn(),
  setOrigin: vi.fn(),
  saveRecipe: vi.fn(),
  previewed: vi.fn(),
  saved: { data: undefined as { name: string } | undefined, variables: undefined as object | undefined },
}));

const track = (position: number, requestId: string | null) => ({
  externalId: `t-${position}`,
  requestId,
  title: `Track ${position}`,
  artist: "Test Artist",
  artistExternalId: null,
  durationMs: 120_000,
  trackNumber: position,
  discNumber: 1,
  plays: null,
  hasPreview: false,
  album: { externalId: "al-1", name: "Album", cover: null },
  inLibrary: true,
  slskd_request_id: null,
  status: null,
  failureReason: null,
  extra: false,
});

vi.mock("@hooks/ui/useDebounce", () => ({ useDebounce: <T,>(value: T) => value }));
vi.mock("@hooks/ui/useMediaQuery", () => ({ useMediaQuery: () => true }));
vi.mock("@hooks/api/queries/widgets/useSetGrammar", () => ({ useSetGrammar: () => ({ data: createSetGrammar() }) }));
vi.mock("@hooks/api/queries/widgets/useWidgetHousehold", () => ({ useWidgetHousehold: () => ({ data: [] }) }));
vi.mock("@hooks/api/queries/playlists/useNeverLabels", () => ({
  useNeverTrackLabels: () => ({ data: { items: [] } }),
  useNeverAlbumLabels: () => ({ data: {} }),
}));
vi.mock("@hooks/api/queries/playlists/useSmartPreview", () => ({
  useSmartPreview: (_playlistId: string | null, set: PlaylistSetQuery | null) => {
    spies.previewed(set);
    return { data: set ? { tracks: [track(1, "req-1")] } : undefined, isLoading: false };
  },
}));
vi.mock("@hooks/api/queries/playlists/useVersions", () => ({
  usePlaylistVersions: () => ({
    data: {
      versions: [
        { version: 3, createdAt: "2026-12-20T12:00:00Z", tracks: 2, current: true },
        { version: 2, createdAt: "2026-12-13T12:00:00Z", tracks: 2, current: false },
      ],
    },
  }),
  usePlaylistVersionTracks: (_playlistId: string, version: number | null) => ({
    data: version === null ? undefined : { tracks: [track(1, "req-1"), track(9, "req-9")] },
    isLoading: false,
  }),
}));
vi.mock("@hooks/api/mutations/playlists/useSmartPlaylistActions", () => ({
  useUpdateSmartSet: () => ({ mutate: spies.update, isPending: false }),
  useKeepVersion: () => ({ mutate: spies.keep, isPending: false }),
  useSetSlotOrigin: () => ({ mutate: spies.setOrigin, isPending: false }),
  useSaveVersionAsManual: () => ({ mutate: spies.saveVersion, isPending: false, ...spies.saved }),
}));
vi.mock("@hooks/api/mutations/widgets/useSaveSmartPlaylist", () => ({
  useSaveSmartPlaylist: () => ({ mutate: spies.saveRecipe, isPending: false }),
}));
vi.mock("@features/discover/components/WidgetWorkshop/PlaylistSteps/SingleListSteps", () => ({
  SingleListSteps: ({ onChange }: { onChange: (change: (set: PlaylistSetQuery) => PlaylistSetQuery) => void }) => (
    <button type="button" onClick={() => onChange((set) => ({ ...set, mix: { ...set.mix, perArtist: 5 } }))}>
      change-rule
    </button>
  ),
}));
vi.mock("@features/discover/components/WidgetWorkshop/PlaylistSteps/SlotSource", () => ({
  SlotSource: ({
    slot,
    onChange,
  }: {
    slot: PlaylistSetQuery["slots"][number];
    onChange: (change: (s: typeof slot) => typeof slot) => void;
  }) => (
    <button type="button" onClick={() => onChange((current) => ({ ...current, origin: "genre", param: "Rock" }))}>
      build-from-{slot.origin}
    </button>
  ),
}));
vi.mock("@features/discover/components/WidgetsDialog/WidgetsDialog", () => ({
  WidgetsDialog: ({ opening }: { opening: { target: { widgetId: string } } }) => (
    <div>editing-{opening.target.widgetId}</div>
  ),
}));
vi.mock("@features/discover/components/SmartRuleForm/SmartRuleForm", () => ({
  SmartRuleForm: ({ note }: { note?: string }) => <p>{note}</p>,
}));
vi.mock("../RecipePreview", () => ({ RecipePreview: () => <div>recipe-preview</div> }));
vi.mock("../WorkshopDetails", () => ({
  WorkshopDetails: ({ versions }: { versions?: React.ReactNode }) => <div>{versions}</div>,
}));
vi.mock("../../../hooks/useSavedIdentity", () => ({
  useSavedIdentity: () => ({
    nameDraft: { shown: "Road Trip", commit: vi.fn() },
    description: { value: "", change: vi.fn(), finish: vi.fn() },
  }),
}));
vi.mock("../../../hooks/useWorkshopPlayback", () => ({
  useWorkshopPlayback: () => ({ onPlay: vi.fn(), onShuffle: vi.fn(), onEnqueue: vi.fn() }),
}));

const SET: PlaylistSetQuery = { ...DEFAULT_PLAYLIST_SET, slots: [DEFAULT_PLAYLIST_SET.slots[0]] };

const playlist = {
  id: "pl-1",
  name: "Road Trip",
  cover: null,
  tracks: [track(1, "req-1")],
  libraryTrackCount: 1,
  origin: { kind: "created" },
  visibility: "private",
  sourceProvider: null,
  syncEnabled: false,
  nameLock: null,
  editLimits: { nameChars: 200, descriptionChars: 300, coverBytes: 4096, coverTypes: [], fileChars: 64 },
} as unknown as PlaylistDetail;

function workshop(smart: PlaylistSmartDefinition) {
  return renderWithProviders(
    <SmartPlaylistWorkshop
      smart={smart}
      playlist={playlist}
      target={{ mode: "playlist", id: "pl-1", name: "Road Trip", artistName: "", cover: null }}
      onExit={vi.fn()}
      onClose={vi.fn()}
      onNavigate={vi.fn()}
    />
  );
}

const setSmart = (set: PlaylistSetQuery = SET): PlaylistSmartDefinition => ({
  kind: "set",
  set,
  nextRunAt: null,
  lastRunAt: null,
  version: 3,
});

beforeEach(() => {
  vi.clearAllMocks();
  spies.saved.data = undefined;
  spies.saved.variables = undefined;
});

describe("a smart playlist built from a rule", () => {
  it("offers to save the rule only once it changed", async () => {
    workshop(setSmart());
    expect(screen.queryByRole("button", { name: "Save rule" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "change-rule" }));
    await userEvent.click(screen.getByRole("button", { name: "Save rule" }));

    expect(spies.update).toHaveBeenCalledWith({
      playlistId: "pl-1",
      set: expect.objectContaining({ mix: expect.objectContaining({ perArtist: 5 }) }),
    });
  });

  it("bans a track of the preview from the rule", async () => {
    workshop(setSmart());

    await userEvent.click(screen.getByRole("button", { name: "Never include Track 1" }));

    expect(spies.previewed.mock.lastCall?.[0]?.never?.tracks).toEqual(["req-1"]);
  });

  it("previews an older version and keeps it", async () => {
    spies.keep.mockImplementation((_input, options) => options.onSuccess());
    workshop(setSmart());

    await userEvent.click(screen.getByRole("button", { name: /^Version 2/ }));
    expect(screen.getByText(/1 track differs from the current list/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Keep" }));

    expect(spies.keep).toHaveBeenCalledWith({ playlistId: "pl-1", version: 2 }, expect.anything());
    expect(screen.getByText(/Version 2 is the playlist now/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument();
  });

  it("goes back to the live preview when a version is discarded", async () => {
    workshop(setSmart());
    await userEvent.click(screen.getByRole("button", { name: /^Version 2/ }));

    await userEvent.click(screen.getByRole("button", { name: "Discard" }));

    expect(screen.getByText("The preview runs the rule on your own data.")).toBeInTheDocument();
  });

  it("saves a version, or the preview, as a manual playlist", async () => {
    workshop(setSmart());

    await userEvent.click(screen.getByRole("button", { name: "Save version 2 as manual playlist" }));
    await userEvent.click(screen.getByRole("button", { name: "Save as manual playlist" }));

    expect(spies.saveVersion).toHaveBeenNthCalledWith(1, { playlistId: "pl-1", version: 2 });
    expect(spies.saveVersion).toHaveBeenNthCalledWith(2, { playlistId: "pl-1", version: null });
  });

  it("says where the saved copy went", () => {
    spies.saved.data = { name: "Road Trip copy" };
    spies.saved.variables = { version: 2 };
    workshop(setSmart());

    expect(screen.getByText(/Saved “Road Trip copy” from version 2 to your library, 2 tracks/)).toBeInTheDocument();
  });

  it("keeps no version list when a refresh replaces and deletes", () => {
    workshop(setSmart({ ...SET, onRefresh: { mode: "delete", keep: 1 } }));

    expect(screen.queryByRole("heading", { name: "Versions" })).not.toBeInTheDocument();
  });
});

describe("a playlist that is one list of a widget", () => {
  const member = (): PlaylistSmartDefinition => ({
    kind: "member",
    widgetId: "w-1",
    widgetName: "Daily mixes",
    slotId: "slot-1",
    listCount: 6,
    set: { ...SET, outside: { mode: "download", share: 20, expireWeeks: 4, keepRating: 3 } },
    nextRunAt: null,
  });

  it("shows what the whole widget shares and opens the widget to change it", async () => {
    workshop(member());

    expect(screen.getByText("One of the 6 lists of Daily mixes")).toBeInTheDocument();
    const outside = screen.getByText("Outside library").closest("div");
    expect(outside).toHaveTextContent("after 4 weeks; 3 stars or more keep them");

    await userEvent.click(screen.getByRole("button", { name: "Edit in Daily mixes" }));
    expect(screen.getByText("editing-w-1")).toBeInTheDocument();
  });

  it("saves where this one list is built from", async () => {
    workshop(member());
    expect(screen.queryByRole("button", { name: "Save rule" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "build-from-onRepeat" }));
    await userEvent.click(screen.getByRole("button", { name: "Save rule" }));

    expect(spies.setOrigin).toHaveBeenCalledWith(
      expect.objectContaining({ widgetId: "w-1", slotId: "slot-1", origin: "genre", param: "Rock" }),
      expect.anything()
    );
  });
});

describe("a playlist made with a widget recipe", () => {
  it("says the widget does not change with it", () => {
    workshop({
      kind: "recipe",
      rule: {
        refresh: "weekly",
        timeZone: "UTC",
        query: {
          type: "recipe",
          subject: "tracks",
          measure: "plays",
          time: { mode: "relative", days: 14 },
          pick: { by: "plays", order: "desc", limit: 8, random: null },
        },
      },
    } as unknown as PlaylistSmartDefinition);

    const rule = screen.getByText("Made with a widget recipe. Changing it here does not change the widget.");
    expect(rule).toBeInTheDocument();
    expect(screen.getByText("recipe-preview")).toBeInTheDocument();
    expect(within(document.body).queryByRole("button", { name: "Save rule" })).not.toBeInTheDocument();
  });
});
