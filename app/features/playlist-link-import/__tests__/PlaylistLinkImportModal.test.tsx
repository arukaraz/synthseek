import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LibrarySourceDescription } from "@hooks/api/queries/library-source/types";
import { getDockJob, resetDockStore } from "@hooks/api/subscriptions/shared/progressDock";
import enCommon from "@modules/i18n/messages/en/common.json";
import enErrors from "@modules/i18n/messages/en/errors.json";
import enLibrary from "@modules/i18n/messages/en/library.json";

import type { PlaylistPreview } from "../types";

const mocks = vi.hoisted(() => ({
  preview: { mutateAsync: vi.fn() },
  save: { mutateAsync: vi.fn(), mutate: vi.fn(), isPending: false },
  saveProvider: [] as string[],
  announce: vi.fn(),
  uuid: vi.fn(() => "job-1"),
}));

vi.mock("@hooks/api/mutations/library-source/usePreviewPlaylistFromLink", () => ({
  usePreviewPlaylistFromLink: () => mocks.preview,
}));

vi.mock("@hooks/api/mutations/library-source/useSaveLibrarySourceChanges", () => ({
  useSaveLibrarySourceChanges: (providerName: string) => {
    mocks.saveProvider.push(providerName);
    return mocks.save;
  },
}));

vi.mock("@utils/announcer", () => ({ announce: mocks.announce }));

vi.mock("@utils/uuid", () => ({ generateUuid: mocks.uuid }));

vi.mock("next/image", () => ({
  default: ({ src, onError }: { src: string; onError?: () => void }) => (
    <button type="button" data-testid="artwork" data-src={src} onClick={onError} />
  ),
}));

import { PlaylistLinkImportModal } from "../PlaylistLinkImportModal";

const copy = enLibrary.librarySource.linkImport;
const LINK = "https://www.youtube.com/playlist?list=PL1";

const SOURCE: LibrarySourceDescription = {
  provider: "youtube",
  name: "YouTube",
  configured: true,
  connected: false,
  pending: false,
  needsReconnect: false,
  externalUsername: null,
  capabilities: {
    connect: "none",
    itemTypes: ["playlist"],
    watch: { playlists: false, savedAlbums: false },
    streamsAudio: false,
    playlistLinks: { accepted: true, needsConnection: false },
  },
};

function playlist(
  overrides: Partial<PlaylistPreview> = {},
  item: Partial<PlaylistPreview["item"]> = {}
): PlaylistPreview {
  return {
    item: {
      id: "PL1",
      type: "playlist",
      name: "Classic Punk",
      subtitle: "Curator",
      image: null,
      totalTracks: 2,
      externalUrl: LINK,
      imported: false,
      syncEnabled: false,
      lastSyncedAt: null,
      localId: null,
      contentsWithheld: false,
      ...item,
    },
    tracks: [
      {
        title: "Ramones - Blitzkrieg Bop (Official Music Video)",
        byline: "RHINO",
        durationMs: 132_000,
        image: "https://i.ytimg.com/vi/aaaaaaaaaaa/mqdefault.jpg",
      },
      { title: "London Calling", byline: "The Clash - Topic", durationMs: 3_725_000, image: null },
    ],
    unavailable: 0,
    unread: 0,
    ...overrides,
  };
}

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function renderModal(onOpenChange = vi.fn()) {
  render(<PlaylistLinkImportModal source={SOURCE} open onOpenChange={onOpenChange} />);
  return onOpenChange;
}

function linkInput() {
  return screen.getByLabelText(copy.linkLabel);
}

function loadButton() {
  return screen.getByRole("button", { name: enLibrary.librarySource.link.load });
}

function confirmButton(name: string) {
  return screen.getByRole("button", { name });
}

async function loadPlaylist(loaded: PlaylistPreview) {
  mocks.preview.mutateAsync.mockResolvedValue(loaded);
  await userEvent.type(linkInput(), LINK);
  await userEvent.click(loadButton());
  await screen.findByText(loaded.item.name);
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.save.isPending = false;
  mocks.saveProvider.length = 0;
  mocks.save.mutateAsync.mockResolvedValue({});
  act(() => resetDockStore());
});

describe("PlaylistLinkImportModal", () => {
  it("opens on the link field, named and described for the source, with nothing to import yet", () => {
    renderModal();

    const dialog = screen.getByRole("dialog", { name: "Import a YouTube playlist" });
    expect(dialog).toHaveAccessibleDescription(copy.description);
    expect(linkInput()).toHaveAttribute("placeholder", "Paste a YouTube playlist link");
    expect(linkInput()).toHaveAttribute("inputmode", "url");
    expect(screen.getByText(copy.idle)).toBeInTheDocument();
    expect(loadButton()).toBeDisabled();
    expect(confirmButton(copy.import)).toBeDisabled();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(mocks.saveProvider.at(-1)).toBe("YouTube");
  });

  it("does not read a link that is only spaces", async () => {
    renderModal();

    await userEvent.type(linkInput(), "   ");

    expect(loadButton()).toBeDisabled();
    await userEvent.type(linkInput(), "{Enter}");
    expect(mocks.preview.mutateAsync).not.toHaveBeenCalled();
  });

  it("reads the trimmed link for its source, holds the field while it reads, and says so", async () => {
    const pending = deferred<PlaylistPreview>();
    mocks.preview.mutateAsync.mockReturnValue(pending.promise);
    renderModal();

    await userEvent.type(linkInput(), `  ${LINK}  `);
    await userEvent.click(loadButton());

    expect(mocks.preview.mutateAsync).toHaveBeenCalledWith({ provider: "youtube", link: LINK });
    expect(screen.getByText(copy.reading)).toBeInTheDocument();
    expect(screen.queryByText(copy.idle)).not.toBeInTheDocument();
    expect(linkInput()).toBeDisabled();
    expect(loadButton()).toBeDisabled();
    expect(confirmButton(copy.import)).toBeDisabled();
    expect(mocks.announce).toHaveBeenCalledWith(copy.reading);

    await act(async () => {
      pending.resolve(playlist());
    });

    expect(screen.queryByText(copy.reading)).not.toBeInTheDocument();
    expect(linkInput()).toBeEnabled();
    expect(linkInput()).toHaveValue(`  ${LINK}  `);
    expect(mocks.announce).toHaveBeenLastCalledWith("Classic Punk loaded, 2 songs");
  });

  it("shows the playlist it read: its name, owner, count and length, a link out, and each song in order", async () => {
    renderModal();

    await loadPlaylist(playlist());

    expect(screen.getByText("Curator · 2 songs · 1h 4m")).toBeInTheDocument();
    const out = screen.getByRole("link", { name: "Open in YouTube" });
    expect(out).toHaveAttribute("href", LINK);
    expect(out).toHaveAttribute("target", "_blank");
    expect(out).toHaveAttribute("rel", "noopener noreferrer");

    const region = screen.getByRole("region", { name: "Songs in Classic Punk" });
    expect(region).toHaveAttribute("tabindex", "0");
    const rows = within(region).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("1Ramones - Blitzkrieg Bop (Official Music Video)RHINO2:12");
    expect(rows[1]).toHaveTextContent("2London CallingThe Clash - Topic1:02:05");
    expect(within(rows[0]).getByTestId("artwork")).toHaveAttribute(
      "data-src",
      `/api/artwork?url=${encodeURIComponent("https://i.ytimg.com/vi/aaaaaaaaaaa/mqdefault.jpg")}`
    );
    expect(within(rows[1]).queryByTestId("artwork")).not.toBeInTheDocument();
    expect(screen.queryByText(copy.idle)).not.toBeInTheDocument();
    expect(screen.queryByText(/unavailable/)).not.toBeInTheDocument();
    expect(screen.getByRole("switch", { name: enLibrary.librarySource.syncConfig.keepInSync })).not.toBeChecked();
    expect(confirmButton("Import 2 songs")).toBeEnabled();
  });

  it("drops a thumbnail that fails to load and keeps its row", async () => {
    renderModal();
    await loadPlaylist(playlist());
    const row = within(screen.getByRole("list")).getAllByRole("listitem")[0];

    act(() => {
      within(row).getByTestId("artwork").click();
    });

    expect(within(row).queryByTestId("artwork")).not.toBeInTheDocument();
    expect(row).toHaveTextContent("Ramones - Blitzkrieg Bop");
  });

  it("words one song in the singular", async () => {
    renderModal();

    await loadPlaylist(playlist({ tracks: playlist().tracks.slice(0, 1) }, { totalTracks: 1 }));

    expect(screen.getByText("Curator · 1 song · 2 min")).toBeInTheDocument();
    expect(confirmButton("Import 1 song")).toBeEnabled();
  });

  it("says how many songs are unavailable and left out, and nothing when none is", async () => {
    renderModal();

    await loadPlaylist(playlist({ unavailable: 5 }));

    expect(screen.getByText("5 songs are unavailable and are left out.")).toBeInTheDocument();
    expect(screen.queryByText(copy.alreadyImported)).not.toBeInTheDocument();
    expect(screen.queryByText("Showing the first 2 songs. The rest are read when you import.")).not.toBeInTheDocument();
  });

  it("says it lists only the first songs of a long playlist, drops the length it cannot know, and imports the playlist whole", async () => {
    renderModal();

    await loadPlaylist(playlist({ unread: 148 }, { totalTracks: 150 }));

    expect(screen.getByText("Showing the first 2 songs. The rest are read when you import.")).toBeInTheDocument();
    expect(screen.getByText("Curator · 150 songs")).toBeInTheDocument();
    expect(confirmButton(copy.importPlaylist)).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Import 150 songs" })).not.toBeInTheDocument();
  });

  it("says in one line why a link could not be read, goes back to the start, and clears the line on typing", async () => {
    mocks.preview.mutateAsync.mockRejectedValue({ data: { appCode: "LIBRARY_SOURCE_LINK_NOT_RECOGNIZED" } });
    renderModal();

    await userEvent.type(linkInput(), "https://example.com");
    await userEvent.click(loadButton());

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(enErrors.LIBRARY_SOURCE_LINK_NOT_RECOGNIZED.description);
    expect(screen.getByText(copy.idle)).toBeInTheDocument();
    expect(linkInput()).toBeEnabled();
    expect(confirmButton(copy.import)).toBeDisabled();

    await userEvent.type(linkInput(), "x");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("puts the listener back in the link field after a link could not be read", async () => {
    mocks.preview.mutateAsync.mockRejectedValue({ data: { appCode: "LIBRARY_SOURCE_LINK_NOT_RECOGNIZED" } });
    renderModal();

    await userEvent.type(linkInput(), "https://example.com");
    await userEvent.click(loadButton());
    await screen.findByRole("alert");

    expect(linkInput()).toHaveFocus();
  });

  it("closes at once on Import, shows the import in the corner notice and asks for the playlist with the sync choice", async () => {
    const onOpenChange = renderModal();
    await loadPlaylist(playlist());
    await userEvent.click(screen.getByRole("switch"));

    await userEvent.click(confirmButton("Import 2 songs"));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(mocks.save.mutateAsync).toHaveBeenCalledWith({
      provider: "youtube",
      jobId: "job-1",
      toImport: [{ id: "PL1", type: "playlist", syncEnabled: true }],
    });
    expect(getDockJob("job-1")).toMatchObject({
      kind: "link-import",
      provider: "youtube",
      status: "running",
      items: [{ key: "PL1", name: "Classic Punk", state: "pending", tracks: { processed: 0, total: 2 } }],
    });
  });

  it("imports without sync when the switch was left off", async () => {
    renderModal();
    await loadPlaylist(playlist());

    await userEvent.click(confirmButton("Import 2 songs"));

    expect(mocks.save.mutateAsync.mock.calls[0][0].toImport).toEqual([
      { id: "PL1", type: "playlist", syncEnabled: false },
    ]);
  });

  it("takes the corner notice away when the import could not be started", async () => {
    mocks.save.mutateAsync.mockRejectedValue(new Error("boom"));
    renderModal();
    await loadPlaylist(playlist());

    await userEvent.click(confirmButton("Import 2 songs"));
    await act(async () => {});

    expect(getDockJob("job-1")).toBeNull();
  });

  it("offers only the sync choice of a playlist that is already imported, and saves it once it changes", async () => {
    const onOpenChange = renderModal();
    await loadPlaylist(playlist({}, { imported: true, syncEnabled: true, localId: "local-1" }));

    expect(screen.getByText(copy.alreadyImported)).toBeInTheDocument();
    expect(screen.getByRole("switch")).toBeChecked();
    expect(screen.queryByRole("button", { name: "Import 2 songs" })).not.toBeInTheDocument();
    expect(confirmButton(enCommon.save)).toBeDisabled();

    await userEvent.click(screen.getByRole("switch"));
    await userEvent.click(confirmButton(enCommon.save));

    expect(mocks.save.mutateAsync).not.toHaveBeenCalled();
    expect(mocks.save.mutate).toHaveBeenCalledWith(
      { provider: "youtube", jobId: "job-1", toToggleSync: [{ localId: "local-1", syncEnabled: false }] },
      { onSuccess: expect.any(Function) }
    );
    expect(getDockJob("job-1")).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();

    act(() => {
      mocks.save.mutate.mock.calls[0][1].onSuccess();
    });

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("holds the confirm button while a save is in flight", async () => {
    mocks.save.isPending = true;
    renderModal();

    await loadPlaylist(playlist());

    expect(confirmButton("Import 2 songs")).toBeDisabled();
  });

  it("closes on Cancel without importing", async () => {
    const onOpenChange = renderModal();
    await loadPlaylist(playlist());

    await userEvent.click(screen.getByRole("button", { name: enCommon.cancel }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(mocks.save.mutateAsync).not.toHaveBeenCalled();
    expect(getDockJob("job-1")).toBeNull();
  });

  it("says nothing about a playlist that finishes loading after the dialog was closed", async () => {
    const pending = deferred<PlaylistPreview>();
    mocks.preview.mutateAsync.mockReturnValue(pending.promise);
    const { rerender } = render(<PlaylistLinkImportModal source={SOURCE} open onOpenChange={vi.fn()} />);
    await userEvent.type(linkInput(), LINK);
    await userEvent.click(loadButton());

    rerender(<PlaylistLinkImportModal source={SOURCE} open={false} onOpenChange={vi.fn()} />);
    mocks.announce.mockClear();
    await act(async () => {
      pending.resolve(playlist());
    });

    expect(mocks.announce).not.toHaveBeenCalled();
  });

  it("starts over when it is opened again", async () => {
    const { rerender } = render(<PlaylistLinkImportModal source={SOURCE} open onOpenChange={vi.fn()} />);
    await loadPlaylist(playlist());

    rerender(<PlaylistLinkImportModal source={SOURCE} open={false} onOpenChange={vi.fn()} />);
    rerender(<PlaylistLinkImportModal source={SOURCE} open onOpenChange={vi.fn()} />);

    expect(linkInput()).toHaveValue("");
    expect(screen.getByText(copy.idle)).toBeInTheDocument();
    expect(screen.queryByText("Classic Punk")).not.toBeInTheDocument();
  });
});
