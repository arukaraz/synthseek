import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders, screen, userEvent, waitFor } from "@test/test-utils";

import { NewPlaylistWorkshop } from "../NewPlaylistWorkshop";

const spies = vi.hoisted(() => ({
  create: vi.fn(),
  ensure: vi.fn(async (track: { requestId: string | null }) => track.requestId ?? "req-new"),
  detail: vi.fn(),
}));

const catalogTrack = (id: string, title: string) => ({
  id,
  type: "track",
  title,
  artist: "Test Artist",
  artists: [{ id: "ar-1", name: "Test Artist" }],
  duration_ms: 180_000,
  track_number: 1,
  disc_number: 1,
  isrc: null,
  preview_url: null,
  album: { id: "al-1", name: "Album", images: [] },
});

const centerWithin = vi.hoisted(() => vi.fn());
vi.mock("@utils/scroll-within", () => ({ centerWithin }));
vi.mock("@hooks/ui/useDebounce", () => ({ useDebounce: <T,>(value: T) => value }));
vi.mock("@hooks/ui/useMediaQuery", () => ({ useMediaQuery: () => true }));
vi.mock("@hooks/api/queries/content-detail", () => ({ usePlaylistDetail: () => spies.detail() }));
vi.mock("@hooks/api/queries/useQuickSearch", () => ({
  useQuickSearch: (draft: string) => ({
    query: draft,
    data: { results: { tracks: { items: [catalogTrack("x-owned", "Owned"), catalogTrack("x-new", "Fresh")] } } },
  }),
}));
vi.mock("@hooks/api/queries/library/useLibraryTracks", () => ({
  useLibraryTracks: () => ({ items: [{ id: "req-owned", external_id: "x-owned" }] }),
}));
vi.mock("@hooks/api/queries/widgets/useSetGrammar", () => ({ useSetGrammar: () => ({ data: undefined }) }));
vi.mock("@hooks/api/queries/playlists/useSmartPreview", () => ({
  useSmartPreview: () => ({ data: { tracks: [] }, isLoading: false }),
}));
vi.mock("@hooks/api/mutations/playlists/useEnsureTrackRequest", () => ({
  useEnsureTrackRequest: () => ({ ensure: spies.ensure, pendingId: null }),
}));
vi.mock("@hooks/api/mutations/playlists/useSmartPlaylistActions", () => ({
  useCreateWorkshopPlaylist: () => ({ mutate: spies.create, isPending: false }),
  useSaveVersionAsManual: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@features/discover/components/WidgetWorkshop/PlaylistSteps/SingleListSteps", () => ({
  SingleListSteps: () => <div>rule-steps</div>,
}));

const onCreated = vi.fn();

function workshop(sourceId: string | null = null) {
  return renderWithProviders(
    <NewPlaylistWorkshop sourceId={sourceId} onExit={vi.fn()} onClose={vi.fn()} onCreated={onCreated} />
  );
}

async function add(title: RegExp) {
  await userEvent.type(screen.getByRole("combobox", { name: "Search tracks to add" }), "a");
  await userEvent.click(screen.getByRole("option", { name: title }));
}

beforeEach(() => {
  vi.clearAllMocks();
  spies.create.mockImplementation((_input, options) => options.onSuccess({ id: "pl-new" }));
  spies.detail.mockReturnValue({ data: undefined, isError: false });
});

describe("a new manual playlist", () => {
  it("asks for a track before it can suggest, then says suggestions come after creating", async () => {
    workshop();
    expect(screen.getByText("Add a track to start getting suggestions from its artists.")).toBeInTheDocument();

    await add(/Owned/);

    expect(screen.getByText("Suggestions appear once you create the playlist.")).toBeInTheDocument();
  });

  it("adds an owned track as it is and requests one from the catalog, offering neither twice", async () => {
    workshop();

    await add(/Owned.*In your library/);
    expect(spies.ensure).toHaveBeenLastCalledWith(expect.objectContaining({ requestId: "req-owned" }));
    await add(/Fresh.*Request and add/);
    expect(spies.ensure).toHaveBeenLastCalledWith(expect.objectContaining({ requestId: null }));
    await userEvent.type(screen.getByRole("combobox", { name: "Search tracks to add" }), "a");

    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("scrolls the list to each track as it is added", async () => {
    workshop();
    centerWithin.mockClear();

    await add(/Owned/);
    await waitFor(() => expect(centerWithin).toHaveBeenCalledTimes(1));
    expect(centerWithin.mock.calls[0]?.[0]).toHaveAttribute("data-row-id", "req-owned");

    await add(/Fresh/);
    await waitFor(() => expect(centerWithin).toHaveBeenCalledTimes(2));
    expect(centerWithin.mock.calls[1]?.[0]).toHaveAttribute("data-row-id", "req-new");
  });

  it("drives the search from the keyboard", async () => {
    workshop();
    const search = screen.getByRole("combobox", { name: "Search tracks to add" });

    await userEvent.type(search, "a");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(spies.ensure).toHaveBeenLastCalledWith(expect.objectContaining({ externalId: "x-new" }));

    await userEvent.type(search, "a{Escape}");
    expect(search).toHaveValue("");
  });

  it("creates it with its name, description, visibility and tracks", async () => {
    workshop();
    await userEvent.type(screen.getByLabelText("Name"), "Drive");
    await userEvent.type(screen.getByLabelText("Description"), " Night ");
    await userEvent.click(screen.getByRole("button", { name: /^Shared/ }));
    await add(/Owned/);
    await userEvent.click(screen.getByRole("button", { name: "Create playlist" }));

    await waitFor(() =>
      expect(spies.create).toHaveBeenCalledWith(
        { name: "Drive", description: "Night", visibility: "shared", trackIds: ["req-owned"] },
        expect.anything()
      )
    );
    expect(onCreated).toHaveBeenCalledWith({ id: "pl-new", name: "Drive" });
  });
});

describe("a new smart playlist", () => {
  it("is created from its rule under the default name", async () => {
    workshop();
    await userEvent.click(screen.getByRole("button", { name: /^Smart/ }));
    expect(screen.getByText("rule-steps")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Create playlist" }));

    expect(spies.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "New playlist",
        smartSet: expect.objectContaining({ slots: [expect.objectContaining({ origin: "genre" })] }),
      }),
      expect.anything()
    );
  });
});

describe("a clone", () => {
  const source = {
    id: "pl-1",
    name: "Road Trip",
    description: "Long drives",
    visibility: "private",
    smart: null,
    tracks: [],
  };

  it("waits for the playlist it copies", () => {
    workshop("pl-1");

    expect(screen.queryByRole("button", { name: "Create playlist" })).not.toBeInTheDocument();
  });

  it("opens prefilled, with its type locked and nothing saved", () => {
    spies.detail.mockReturnValue({ data: source, isError: false });
    workshop("pl-1");

    expect(screen.getByLabelText("Name")).toHaveValue("Road Trip clone");
    expect(screen.getByLabelText("Description")).toHaveValue("Long drives");
    expect(screen.getByText("Cloned from Road Trip")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Smart/ })).toBeDisabled();
    expect(spies.create).not.toHaveBeenCalled();
  });
});
