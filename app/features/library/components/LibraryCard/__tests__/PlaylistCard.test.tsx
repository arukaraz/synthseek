import { describe, it, expect, vi } from "vitest";

import { renderWithProviders, screen } from "@test/test-utils";
import type { LibraryPlaylistItem } from "@hooks/api/queries/library/types";

const renameMutate = vi.fn();

vi.mock("@hooks/api/mutations/playlists/useRenamePlaylist", () => ({
  useRenamePlaylist: () => ({ mutate: renameMutate, isPending: false }),
}));

const setVisibilityMutate = vi.fn();

vi.mock("@hooks/api/mutations/playlists/useSetPlaylistVisibility", () => ({
  useSetPlaylistVisibility: () => ({ mutate: setVisibilityMutate, isPending: false }),
}));

const viewer = vi.hoisted(() => ({ id: "user-1", role: "member" }));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ currentUser: viewer, isAdmin: viewer.role === "admin" }),
}));

import { PlaylistCard } from "../PlaylistCard";

function createLibraryPlaylist(overrides?: Partial<LibraryPlaylistItem>): LibraryPlaylistItem {
  return {
    id: "pl-1",
    external_id: "ext-1",
    name: "Road Trip",
    owner: "nexus",
    image: null,
    images: [],
    status: "complete",
    total_tracks: 20,
    completed_tracks: 18,
    source_provider: null,
    origin: { kind: "created" },
    sync_enabled: false,
    smart: false,
    visibility: "shared",
    owner_id: "user-1",
    created_at: new Date("2024-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

function getCard(): HTMLElement {
  return screen.getByRole("button", { name: /Open details for Road Trip/i });
}

describe("PlaylistCard", () => {
  it("is presentational with no open-card semantics when onOpen is absent", () => {
    renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} />);

    expect(screen.queryByRole("button", { name: /Open details for Road Trip/i })).not.toBeInTheDocument();
    expect(screen.getByText("Road Trip")).toBeInTheDocument();
  });

  it("says where the playlist came from under its name", () => {
    renderWithProviders(
      <PlaylistCard item={createLibraryPlaylist({ origin: { kind: "catalog", provider: "deezer" } })} />
    );

    expect(screen.getByText("Requested from Deezer")).toBeInTheDocument();
  });

  it("opens the detail flow on click when onOpen is provided", async () => {
    const onOpen = vi.fn();
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} onOpen={onOpen} />);

    await user.click(getCard());

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("opens the detail from the name and from the cover, with the play button shown and no info button", async () => {
    const onOpen = vi.fn();
    const onPlay = vi.fn(async () => undefined);
    const { user, container } = renderWithProviders(
      <PlaylistCard item={createLibraryPlaylist()} onOpen={onOpen} onPlay={onPlay} />
    );

    await user.click(screen.getByText("Road Trip"));
    const cover = container.querySelector("li > div");
    if (cover === null) throw new Error("no cover");
    await user.click(cover);

    expect(onOpen).toHaveBeenCalledTimes(2);
    expect(onPlay).not.toHaveBeenCalled();
    expect(screen.getAllByRole("button", { name: /Open details for Road Trip/i })).toHaveLength(1);
  });

  it("plays from the play button and opens its menu without opening the detail", async () => {
    const onOpen = vi.fn();
    const onPlay = vi.fn(async () => undefined);
    const { user } = renderWithProviders(
      <PlaylistCard item={createLibraryPlaylist()} onOpen={onOpen} onPlay={onPlay} />
    );

    await user.click(screen.getByRole("button", { name: /Play everything we have of Road Trip/i }));
    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));

    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("menuitem", { name: /Rename/i })).toBeInTheDocument();
    expect(onOpen).not.toHaveBeenCalled();
  });

  it.each(["overlay", "corner"] as const)(
    "keeps its menu beside the name and off the cover with the %s chrome",
    (chrome) => {
      const { container } = renderWithProviders(
        <PlaylistCard
          item={createLibraryPlaylist()}
          onOpen={vi.fn()}
          onPlay={vi.fn(async () => undefined)}
          chrome={chrome}
        />
      );

      const cover = container.querySelector("li > div");
      if (cover === null) throw new Error("no cover");
      const menu = screen.getByRole("button", { name: /Playlist actions for Road Trip/i });

      expect(cover).not.toContainElement(menu);
      expect(screen.getByText("Road Trip").closest("div")?.parentElement).toContainElement(menu);
    }
  );

  it("activates with Enter and Space when interactive", async () => {
    const onOpen = vi.fn();
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} onOpen={onOpen} />);

    const card = getCard();
    card.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");

    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  it("renders an enabled rename and delete for a local playlist", async () => {
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} />);

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));

    expect(screen.getByRole("menuitem", { name: /Rename/i })).not.toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitem", { name: /Delete/i })).not.toHaveAttribute("aria-disabled", "true");
  });

  it("marks a smart playlist, with no separate rule action", async () => {
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist({ smart: true })} />);

    expect(screen.getByText(/^Smart · /)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));
    expect(screen.queryByRole("menuitem", { name: "Edit rule" })).not.toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Rename/i })).not.toHaveAttribute("aria-disabled", "true");
  });

  it("offers Clone right under the visibility action, only where the screen can clone", async () => {
    const onClone = vi.fn();
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} onClone={onClone} />);

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));
    const labels = screen.getAllByRole("menuitem").map((entry) => entry.textContent ?? "");
    expect(labels.indexOf("Clone")).toBe(labels.findIndex((label) => label.startsWith("Make private")) + 1);
    await user.click(screen.getByRole("menuitem", { name: "Clone" }));
    expect(onClone).toHaveBeenCalledTimes(1);
  });

  it("marks only a private playlist under its name", () => {
    const { rerender } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist({ visibility: "private" })} />);

    expect(screen.getByText(/^Private · /)).toBeInTheDocument();

    rerender(<PlaylistCard item={createLibraryPlaylist()} />);

    expect(screen.queryByText(/^Private · /)).not.toBeInTheDocument();
  });

  it.each([
    { visibility: "private", label: "Private: only its owner and administrators can see it", icon: "svg.lucide-lock" },
    { visibility: "shared", label: "Shared: everyone here can see it", icon: "svg.lucide-users" },
  ] as const)(
    "marks a $visibility playlist below its actions menu, and says who can see it on hover",
    async ({ visibility, label, icon }) => {
      const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist({ visibility })} />);

      const mark = screen.getByRole("img", { name: label });
      const menu = screen.getByRole("button", { name: /Playlist actions for Road Trip/i });
      expect(mark).toHaveAttribute("data-visibility", visibility);
      expect(mark.querySelector(icon)).not.toBeNull();
      expect(mark.parentElement).toContainElement(menu);
      expect(menu.compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

      await user.hover(mark);

      expect(await screen.findByRole("tooltip")).toHaveTextContent(label);
    }
  );

  it("lets the owner make a shared playlist private, and a private one shared", async () => {
    viewer.id = "user-1";
    viewer.role = "member";
    const { user, rerender } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} />);

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));
    await user.click(screen.getByRole("menuitem", { name: "Make private" }));

    expect(setVisibilityMutate).toHaveBeenLastCalledWith({ playlistId: "pl-1", visibility: "private" });

    rerender(<PlaylistCard item={createLibraryPlaylist({ visibility: "private" })} />);
    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));
    await user.click(screen.getByRole("menuitem", { name: "Share with everyone" }));

    expect(setVisibilityMutate).toHaveBeenLastCalledWith({ playlistId: "pl-1", visibility: "shared" });
  });

  it("locks the visibility of someone else's playlist for a member and says why", async () => {
    viewer.id = "user-2";
    viewer.role = "member";
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} />);

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));

    const item = screen.getByRole("menuitem", { name: /Make private/ });
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).toHaveTextContent("Only its owner or an administrator can change this");
  });

  it("lets an administrator change the visibility of someone else's playlist", async () => {
    viewer.id = "user-2";
    viewer.role = "admin";
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} />);

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));

    expect(screen.getByRole("menuitem", { name: "Make private" })).not.toHaveAttribute("aria-disabled", "true");
  });

  it("offers no rule on a plain playlist", async () => {
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} />);

    expect(screen.queryByText(/^Smart · /)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));
    expect(screen.queryByRole("menuitem", { name: "Edit rule" })).not.toBeInTheDocument();
  });

  it("disables rename for an imported syncing playlist but keeps delete enabled", async () => {
    const { user } = renderWithProviders(
      <PlaylistCard item={createLibraryPlaylist({ source_provider: "spotify", sync_enabled: true })} />
    );

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));

    expect(screen.getByRole("menuitem", { name: /Rename/i })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitem", { name: /Delete/i })).not.toHaveAttribute("aria-disabled", "true");
  });

  it("keeps Space keystrokes inside the rename dialog input without opening the detail", async () => {
    const onOpen = vi.fn();
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} onOpen={onOpen} />);

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));
    await user.click(screen.getByRole("menuitem", { name: /Rename/i }));

    const input = screen.getByRole("textbox", { name: /Playlist name/i });
    await user.clear(input);
    await user.type(input, "Road Trip 2");

    expect(input).toHaveValue("Road Trip 2");
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("does not open the detail when Enter is pressed inside the rename dialog input", async () => {
    const onOpen = vi.fn();
    const { user } = renderWithProviders(<PlaylistCard item={createLibraryPlaylist()} onOpen={onOpen} />);

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));
    await user.click(screen.getByRole("menuitem", { name: /Rename/i }));

    const input = screen.getByRole("textbox", { name: /Playlist name/i });
    await user.type(input, "{Enter}");

    expect(onOpen).not.toHaveBeenCalled();
  });

  it("enables rename for an imported playlist with sync disabled", async () => {
    const { user } = renderWithProviders(
      <PlaylistCard item={createLibraryPlaylist({ source_provider: "spotify", sync_enabled: false })} />
    );

    await user.click(screen.getByRole("button", { name: /Playlist actions for Road Trip/i }));

    expect(screen.getByRole("menuitem", { name: /Rename/i })).not.toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitem", { name: /Delete/i })).not.toHaveAttribute("aria-disabled", "true");
  });
});
