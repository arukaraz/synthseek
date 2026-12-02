import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "@test/mocks/next.mock";
import { createPlayerActions, createPlayerDevice, createPlayerTrack, createPlayerView } from "@test/factories";
import enPlayer from "@modules/i18n/messages/en/player.json";

import {
  PLAYER_HEADER_SLOT_ID,
  PLAYER_MASTHEAD_SLOT_ID,
  PLAYER_PROGRESS_SLOT_ID,
  STAGE_IMMERSIVE_QUERY,
} from "../constants";
import { Player } from "../Player";
import type { PlayerView } from "../types";

class FakeResizeObserver {
  readonly observe = vi.fn();
  readonly unobserve = vi.fn();
  readonly disconnect = vi.fn();
}

let wideScreen = true;
let shortScreen = false;
let touchScreen = false;
let desktopScreen = false;

function stubMatchMedia(): void {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: query.includes("prefers-reduced-motion")
        ? false
        : query.includes("pointer: coarse")
          ? shortScreen && touchScreen
          : query.includes("max-height")
            ? shortScreen
            : query === STAGE_IMMERSIVE_QUERY
              ? desktopScreen
              : wideScreen,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

function renderPlayer(overrides: Partial<PlayerView> = {}) {
  const actions = createPlayerActions();
  const view = createPlayerView(overrides);
  const result = render(<Player view={view} actions={actions} />);
  return { ...result, actions, view, user: userEvent.setup() };
}

beforeEach(() => {
  wideScreen = true;
  shortScreen = false;
  touchScreen = false;
  desktopScreen = false;
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  stubMatchMedia();
});

afterEach(() => {
  document.getElementById(PLAYER_HEADER_SLOT_ID)?.remove();
  document.getElementById(PLAYER_MASTHEAD_SLOT_ID)?.remove();
});

function moreButtons(layout: "narrow" | "wide"): HTMLElement[] {
  return screen
    .queryAllByRole("button", { name: enPlayer.controls.more })
    .filter((button) => button.classList.contains("hidden") === (layout === "wide"));
}

describe("the player dock", () => {
  it("keeps the more menu while the screen is not short and sideways", () => {
    renderPlayer();

    expect(moreButtons("narrow")).toHaveLength(1);
  });

  it("drops the more menu from the bottom bar of a phone held sideways, where it would not fit above the bar", () => {
    shortScreen = true;
    touchScreen = true;
    renderPlayer();

    expect(moreButtons("narrow")).toHaveLength(0);
  });

  it("keeps the more menu in a short desktop window, which has no touch screen", () => {
    shortScreen = true;
    renderPlayer();

    expect(moreButtons("narrow")).toHaveLength(1);
  });

  it("gives the wide bar a more menu of its own holding devices, player mode, private session and the room", async () => {
    const { actions, user } = renderPlayer();
    const [wide] = moreButtons("wide");

    await user.click(wide);

    const menu = await screen.findByRole("menu");
    const items = Array.from(menu.querySelectorAll('[role^="menuitem"]'));
    expect(items.map((item) => item.textContent)).toEqual([
      `${enPlayer.controls.devices}${enPlayer.devices.thisBrowser}`,
      enPlayer.controls.modes,
      enPlayer.privateSession.label,
      `${enPlayer.listening.title}${enPlayer.listening.nobody}`,
    ]);

    await user.click(screen.getByRole("menuitemcheckbox", { name: enPlayer.privateSession.label }));

    expect(actions.togglePrivateSession).toHaveBeenCalledTimes(1);
  });

  it("leaves devices and player mode to that menu instead of repeating them as buttons on the bar", () => {
    renderPlayer();

    expect(screen.queryByRole("button", { name: enPlayer.controls.devices })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enPlayer.controls.modes })).not.toBeInTheDocument();
  });

  it("marks both more buttons while a private session runs and shows no separate indicator on the bar", () => {
    renderPlayer({ privateSession: true });

    expect(
      screen.getAllByRole("button", { name: `${enPlayer.controls.more}: ${enPlayer.privateSession.on}` })
    ).toHaveLength(2);
    expect(screen.queryByRole("button", { name: enPlayer.privateSession.end })).not.toBeInTheDocument();
  });

  it("keeps the more menu in the compact header player, where it holds the way back to the normal player", () => {
    const slot = document.createElement("div");
    slot.id = PLAYER_HEADER_SLOT_ID;
    document.body.appendChild(slot);
    shortScreen = true;
    touchScreen = true;

    renderPlayer({ mode: "compact" });

    expect(moreButtons("narrow")).toHaveLength(1);
    slot.remove();
  });

  it("moves into the phone's header with no bottom bar left behind", () => {
    const slot = document.createElement("div");
    slot.id = PLAYER_MASTHEAD_SLOT_ID;
    document.body.appendChild(slot);
    wideScreen = false;

    const { container } = renderPlayer();

    expect(container.querySelector("[data-cy=player]")).toBeNull();
    expect(slot.querySelector("[data-cy=player]")).not.toBeNull();
    expect(within(slot).getByRole("button", { name: enPlayer.controls.next })).toBeInTheDocument();
  });

  it.each([
    ["compact player", PLAYER_HEADER_SLOT_ID, true],
    ["phone's header player", PLAYER_MASTHEAD_SLOT_ID, false],
  ])("draws the %s progress line in the header's own slot, so a theme on the bar cannot narrow it", (_, id, wide) => {
    const slot = document.createElement("div");
    slot.id = id;
    const line = document.createElement("div");
    line.id = PLAYER_PROGRESS_SLOT_ID;
    document.body.append(slot, line);
    wideScreen = wide;

    const { view } = renderPlayer({ mode: "compact", positionSeconds: 30 });

    const share = `${((30 / view.track.durationSeconds) * 100).toFixed(2)}%`;
    expect(line.querySelector("[style]")?.getAttribute("style")).toContain(share);
    expect(slot.querySelector(`[style*="${share}"]`)).toBeNull();
    line.remove();
  });

  it("tells a theme where the bar is drawn", () => {
    const slot = document.createElement("div");
    slot.id = PLAYER_HEADER_SLOT_ID;
    document.body.appendChild(slot);

    renderPlayer({ mode: "compact" });

    expect(slot.querySelector("[data-part=player-bar]")?.getAttribute("data-placement")).toBe("header");
  });

  it("makes the docked bar a named region of the page", () => {
    renderPlayer();

    expect(screen.getByRole("region", { name: enPlayer.controls.region })).toContainElement(
      screen.getByRole("button", { name: enPlayer.controls.next })
    );
  });

  it("names the track, the artist and the album it is playing", () => {
    renderPlayer();

    expect(screen.getByText("Digital Love")).toBeInTheDocument();
    expect(screen.getByText("Daft Punk")).toBeInTheDocument();
    expect(screen.getByText("· Discovery", { exact: false })).toBeInTheDocument();
  });

  it("shows where the sound is coming out", () => {
    renderPlayer();

    expect(screen.getAllByText("This browser").length).toBeGreaterThan(0);
  });

  it("shows the elapsed time and the length of the track", () => {
    renderPlayer({ positionSeconds: 65 });

    expect(screen.getByText("1:05")).toBeInTheDocument();
    expect(screen.getByText("5:01")).toBeInTheDocument();
  });

  it("offers play while the track is paused", async () => {
    const { actions, user } = renderPlayer();

    await user.click(screen.getByRole("button", { name: enPlayer.controls.play }));

    expect(actions.togglePlay).toHaveBeenCalled();
  });

  it("offers pause while the track is sounding", () => {
    renderPlayer({ playing: true });

    expect(screen.getByRole("button", { name: enPlayer.controls.pause })).toBeInTheDocument();
  });

  it("shows a spinner rather than a transport face while the stream is loading", () => {
    renderPlayer({ loading: true });

    const transport = screen.getByRole("button", { name: enPlayer.controls.play });
    expect(transport.querySelector(".animate-spin")).not.toBeNull();
  });

  it("shows the transport face again once the stream is ready", () => {
    renderPlayer();

    const transport = screen.getByRole("button", { name: enPlayer.controls.play });
    expect(transport.querySelector(".animate-spin")).toBeNull();
  });

  it("steps through the queue in both directions", async () => {
    const { actions, user } = renderPlayer();

    await user.click(screen.getByRole("button", { name: enPlayer.controls.next }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.previous }));

    expect(actions.next).toHaveBeenCalled();
    expect(actions.previous).toHaveBeenCalled();
  });

  it("stops the player from its own button", async () => {
    const { user, actions } = renderPlayer();
    const stop = screen.getAllByRole("button", { name: enPlayer.controls.stop })[0];

    if (stop !== undefined) await user.click(stop);

    expect(actions.stop).toHaveBeenCalledTimes(1);
  });

  it("wears stop as a badge on the play button at the centre of the docked bar, previous and next on either side", () => {
    renderPlayer();

    const group = screen.getAllByRole("button", { name: enPlayer.controls.stop })[0]?.parentElement;
    if (group === null || group === undefined) throw new Error("no stop button");
    const cluster = [...group.children].map((button) => button.getAttribute("aria-label"));
    const row = [...(group.parentElement?.children ?? [])];
    const centre = row.indexOf(group);

    expect(cluster).toEqual([enPlayer.controls.play, enPlayer.controls.stop]);
    expect(row[centre - 1]?.lastElementChild?.getAttribute("aria-label")).toBe(enPlayer.controls.previous);
    expect(row[centre + 1]?.firstElementChild?.getAttribute("aria-label")).toBe(enPlayer.controls.next);
  });

  it("keeps stop apart from play in the compact player in the header", () => {
    const slot = document.createElement("div");
    slot.id = PLAYER_HEADER_SLOT_ID;
    document.body.appendChild(slot);
    renderPlayer({ mode: "compact" });

    const stops = screen.getAllByRole("button", { name: enPlayer.controls.stop });
    for (const stop of stops) {
      expect(stop.parentElement?.querySelector(`[aria-label="${enPlayer.controls.play}"]`)).toBeNull();
    }
    slot.remove();
  });

  it("offers no second stop while the player is already stopped", () => {
    renderPlayer({ stopped: true });

    const stops = screen.getAllByRole("button", { name: enPlayer.controls.stop });
    expect(stops.length).toBeGreaterThan(0);
    for (const stop of stops) expect(stop).toBeDisabled();
  });

  it("marks shuffle as pressed only while it is on", async () => {
    const { user, actions } = renderPlayer();
    const shuffle = screen.getAllByRole("button", { name: enPlayer.controls.shuffle })[0];
    expect(shuffle).toHaveAttribute("aria-pressed", "false");

    if (shuffle !== undefined) await user.click(shuffle);
    expect(actions.toggleShuffle).toHaveBeenCalled();
  });

  it("names the repeat mode it will move to", () => {
    renderPlayer({ repeat: "one" });

    expect(screen.getAllByRole("button", { name: enPlayer.controls.repeat.one }).length).toBeGreaterThan(0);
  });

  it("starts the name of the cover button with the initials it draws", () => {
    renderPlayer({ track: createPlayerTrack({ artworkUrl: null, album: "Random Access Memories" }) });

    const cover = screen.getByRole("button", { name: new RegExp(enPlayer.controls.openTrack) });

    expect(cover.getAttribute("aria-label")).toBe(`RA ${enPlayer.controls.openTrack}`);
  });

  it("opens the full stage from the cover", async () => {
    const { actions, user } = renderPlayer();

    await user.click(screen.getByRole("button", { name: new RegExp(enPlayer.controls.openTrack) }));

    expect(actions.toggleFullscreen).toHaveBeenCalled();
  });

  it("marks the track as a favourite", async () => {
    const { actions, user } = renderPlayer();

    await user.click(screen.getAllByRole("button", { name: enPlayer.controls.favorite })[0] ?? document.body);

    expect(actions.toggleFavorite).toHaveBeenCalled();
  });

  it("offers to un-favourite a track already marked", () => {
    renderPlayer({ favorite: true });

    expect(screen.getAllByRole("button", { name: enPlayer.controls.unfavorite }).length).toBeGreaterThan(0);
  });

  it("asks for a better copy of the track", async () => {
    const { actions, user } = renderPlayer();

    await user.click(screen.getAllByRole("button", { name: enPlayer.controls.upgrade })[0] ?? document.body);

    expect(actions.searchBetterQuality).toHaveBeenCalled();
  });

  it("refuses a second upgrade while one is already running", () => {
    renderPlayer({ upgrading: true });

    expect(screen.getAllByRole("button", { name: enPlayer.controls.upgrade })[0]).toBeDisabled();
  });

  it("keeps the signal chain hidden until it is asked for", () => {
    renderPlayer();

    expect(screen.queryByText(enPlayer.chain.output)).not.toBeInTheDocument();
  });

  it("spells out the chain from the file to the speakers when it is opened", () => {
    renderPlayer({ chainVisible: true });

    expect(screen.getByText(enPlayer.chain.file)).toBeInTheDocument();
    expect(screen.getByText(enPlayer.chain.server)).toBeInTheDocument();
    expect(screen.getByText(enPlayer.chain.output)).toBeInTheDocument();
    expect(screen.getByText("FLAC 1024 kbps")).toBeInTheDocument();
  });

  it("names the media server a track is streamed from, and says nothing for your own copy", () => {
    const base = createPlayerView();
    const plex = { key: "plex", label: "Plex", detail: "FLAC · 900 kbps", local: false };

    const { unmount } = renderPlayer();
    expect(screen.queryByText("Your library")).not.toBeInTheDocument();
    unmount();

    renderPlayer({ chain: { ...base.chain, source: plex } });
    expect(screen.getByText("Plex")).toBeInTheDocument();
  });

  it("starts the chain at the source the sound comes from", () => {
    const base = createPlayerView();
    const plex = { key: "plex", label: "Plex", detail: "FLAC · 900 kbps", local: false };

    renderPlayer({ chainVisible: true, chain: { ...base.chain, source: plex } });

    expect(screen.getByText(enPlayer.chain.source)).toBeInTheDocument();
    expect(screen.getAllByText("Plex")).toHaveLength(2);
  });

  it("falls back to the album initials when there is no artwork", () => {
    renderPlayer();

    expect(screen.getAllByText("D").length).toBeGreaterThan(0);
  });

  it("shows the artwork when the track has some", () => {
    renderPlayer({ track: createPlayerTrack({ artworkUrl: "/art/cover.jpg" }) });

    expect(screen.getByRole("presentation")).toHaveAttribute("src", expect.stringContaining("cover.jpg"));
  });
});

describe("the private session indicator", () => {
  it("stays out of the player while no private session runs", () => {
    renderPlayer();

    expect(screen.queryByRole("button", { name: enPlayer.privateSession.end })).not.toBeInTheDocument();
  });

  it("shows on the stage, which has no more menu, while a private session runs and ends it on a press", async () => {
    const { actions, user } = renderPlayer({ privateSession: true, fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.privateSession.end }));

    expect(actions.endPrivateSession).toHaveBeenCalledTimes(1);
  });
});

describe("the scrobbling indicator", () => {
  it("reports the state without offering a press when no service is connected", () => {
    renderPlayer();

    expect(screen.getAllByRole("status", { name: enPlayer.scrobble.off }).length).toBeGreaterThan(0);
  });

  it("offers a press once a service is connected", async () => {
    const { actions, user } = renderPlayer({ scrobble: "sending", scrobbleActionable: true });

    const toggle = screen.getAllByRole("button", { name: enPlayer.scrobble.sending })[0];
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    if (toggle !== undefined) await user.click(toggle);

    expect(actions.toggleScrobbling).toHaveBeenCalled();
  });

  it("shows a failing service as failed rather than as sending", () => {
    renderPlayer({ scrobble: "failed", scrobbleActionable: true });

    expect(screen.getAllByRole("button", { name: enPlayer.scrobble.failed }).length).toBeGreaterThan(0);
  });
});

describe("the device menu", () => {
  it("lists this browser and the devices the server knows", () => {
    const kitchen = createPlayerDevice({ id: "kitchen", name: "Kitchen", local: false, active: false, kind: "phone" });
    renderPlayer({ devicesOpen: true, devices: [createPlayerDevice(), kitchen] });

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("This browser")).toBeInTheDocument();
    expect(within(dialog).getByText("Kitchen")).toBeInTheDocument();
  });

  it("does not offer to move the sound to the device that already has it", () => {
    renderPlayer({ devicesOpen: true });

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).queryByRole("button", { name: /This browser/ })).not.toBeInTheDocument();
  });

  it("hands the sound to another device", async () => {
    const kitchen = createPlayerDevice({ id: "kitchen", name: "Kitchen", local: false, active: false });
    const { actions, user } = renderPlayer({ devicesOpen: true, devices: [createPlayerDevice(), kitchen] });

    await user.click(screen.getByRole("button", { name: `${enPlayer.devices.handOver}: Kitchen` }));

    expect(actions.handOverTo).toHaveBeenCalledWith("kitchen");
  });

  it("takes the sound back to this browser", async () => {
    const here = createPlayerDevice({ active: false });
    const kitchen = createPlayerDevice({ id: "kitchen", name: "Kitchen", local: false, active: true });
    const { actions, user } = renderPlayer({ devicesOpen: true, devices: [here, kitchen], activeDevice: kitchen });

    await user.click(screen.getByRole("button", { name: `${enPlayer.devices.playHere}: This browser` }));

    expect(actions.playHere).toHaveBeenCalled();
  });
});

describe("the mode menu", () => {
  it("offers the modes the player can be moved into, and not the one it is already in", () => {
    renderPlayer({ modesOpen: true });

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(enPlayer.modes.caption)).toBeInTheDocument();
    expect(within(dialog).getByText(enPlayer.modes.compact)).toBeInTheDocument();
    expect(within(dialog).getByText(enPlayer.modes.mini)).toBeInTheDocument();
    expect(within(dialog).getAllByRole("button")).toHaveLength(2);
  });

  it("refuses mini on a browser that cannot detach a window, and says why", () => {
    renderPlayer({ modesOpen: true });

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(enPlayer.modes.unsupported)).toBeInTheDocument();
    expect(within(dialog).getByText(enPlayer.modes.mini).closest("button")).toBeDisabled();
  });

  it("switches to the mode the listener picked", async () => {
    const { actions, user } = renderPlayer({ modesOpen: true });

    const dialog = screen.getByRole("dialog");
    const compact = within(dialog).getByText(enPlayer.modes.compact).closest("button");
    if (compact !== null) await user.click(compact);

    expect(actions.selectMode).toHaveBeenCalledWith("compact");
  });
});

describe("the queue panel", () => {
  const upNext = [
    { index: 1, track: createPlayerTrack({ id: "track-2", title: "Aerodynamic" }) },
    { index: 2, track: createPlayerTrack({ id: "track-3", title: "Veridis Quo" }) },
  ];

  it("separates what is playing from what is still to come", () => {
    renderPlayer({
      queueOpen: true,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(enPlayer.queue.nowPlaying)).toBeInTheDocument();
    expect(within(dialog).getByText(enPlayer.queue.upNext)).toBeInTheDocument();
    expect(within(dialog).getByText("Aerodynamic")).toBeInTheDocument();
  });

  it("says the queue is empty rather than showing an empty list", () => {
    renderPlayer({
      queueOpen: true,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext: [], autoplay: [], loop: [] },
    });

    expect(within(screen.getByRole("dialog")).getByText(enPlayer.queue.empty)).toBeInTheDocument();
  });

  it("jumps to a track the listener picked out of the queue", async () => {
    const { actions, user } = renderPlayer({
      queueOpen: true,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    await user.click(screen.getByRole("button", { name: enPlayer.queue.jumpTo.replace("{{title}}", "Veridis Quo") }));

    expect(actions.jumpTo).toHaveBeenCalledWith(2);
  });

  it("drops a track out of the queue", async () => {
    const { actions, user } = renderPlayer({
      queueOpen: true,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    await user.click(screen.getByRole("button", { name: enPlayer.queue.remove.replace("{{title}}", "Aerodynamic") }));

    expect(actions.removeFromQueue).toHaveBeenCalledWith(1);
  });

  it("clears the queue only once the listener confirms it", async () => {
    const { actions, user } = renderPlayer({
      queueOpen: true,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    await user.click(screen.getByRole("button", { name: enPlayer.queue.clear }));
    expect(actions.clearQueue).not.toHaveBeenCalled();
    const confirmation = screen.getByRole("dialog", { name: enPlayer.queue.clearTitle });
    await user.click(within(confirmation).getByRole("button", { name: enPlayer.queue.clear }));

    expect(actions.clearQueue).toHaveBeenCalledTimes(1);
  });

  it("keeps the queue when the listener backs out of clearing it", async () => {
    const { actions, user } = renderPlayer({
      queueOpen: true,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    await user.click(screen.getByRole("button", { name: enPlayer.queue.clear }));
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog", { name: enPlayer.queue.clearTitle })).not.toBeInTheDocument();
    expect(actions.clearQueue).not.toHaveBeenCalled();
  });

  it("offers no clearing while another device owns the queue", () => {
    renderPlayer({
      queueOpen: true,
      queueEditable: false,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    expect(screen.queryByRole("button", { name: enPlayer.queue.clear })).not.toBeInTheDocument();
  });

  it("offers no reordering or removal while another device owns the queue", () => {
    renderPlayer({
      queueOpen: true,
      queueEditable: false,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    expect(
      screen.queryByRole("button", { name: enPlayer.queue.remove.replace("{{title}}", "Aerodynamic") })
    ).not.toBeInTheDocument();
  });

  it("closes the panel", async () => {
    const { actions, user } = renderPlayer({
      queueOpen: true,
      queue: { playing: { index: 0, track: createPlayerTrack() }, upNext, autoplay: [], loop: [] },
    });

    await user.click(screen.getByRole("button", { name: enPlayer.queue.close }));

    expect(actions.toggleQueue).toHaveBeenCalled();
  });

  it("keeps the queue panel out of the way of the full stage", () => {
    renderPlayer({ queueOpen: true, fullscreen: true });

    expect(screen.queryByText(enPlayer.queue.title)).not.toBeInTheDocument();
  });
});

describe("the full stage", () => {
  it("gives the track the whole screen", () => {
    renderPlayer({ fullscreen: true });

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getAllByRole("heading", { name: "Digital Love" })).toHaveLength(2);
    expect(within(dialog).getByText("Discovery")).toBeInTheDocument();
    expect(within(dialog).getByText("Daft Punk")).toBeInTheDocument();
  });

  it("opens the playback settings as a modal over the stage", () => {
    const { rerender, actions, view } = renderPlayer({ fullscreen: true });

    rerender(<Player view={{ ...view, settingsOpen: true }} actions={actions} />);

    const settings = screen.getByRole("dialog", { name: enPlayer.settings.title });
    expect(
      within(settings).getByRole("button", { name: enPlayer.settings.close }).querySelector("svg.lucide-x")
    ).not.toBeNull();
  });

  it("keeps the docked settings panel when the stage is not open", () => {
    renderPlayer({ settingsOpen: true });

    expect(
      screen.getByRole("button", { name: enPlayer.settings.close }).querySelector("svg.lucide-chevron-down")
    ).not.toBeNull();
  });

  it("spells out what is being streamed and what the server is doing", () => {
    renderPlayer({ fullscreen: true });

    expect(screen.getByText("FLAC 1024 kbps")).toBeInTheDocument();
    expect(screen.getByText(enPlayer.stage.serverChip.replace("{{value}}", "Direct"))).toBeInTheDocument();
  });

  it("names the device when the sound is somewhere else", () => {
    const kitchen = createPlayerDevice({ id: "kitchen", name: "Kitchen", local: false });
    renderPlayer({ fullscreen: true, activeDevice: kitchen, devices: [kitchen] });

    expect(screen.getByText("Kitchen")).toBeInTheDocument();
  });

  it("leaves the stage", async () => {
    const { actions, user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.fullscreenClose }));

    expect(actions.toggleFullscreen).toHaveBeenCalled();
  });

  it("turns the stage over to the lyrics", async () => {
    const { actions, user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyrics }));

    expect(actions.toggleLyrics).toHaveBeenCalled();
  });

  it("offers the volume on the stage, which the dock keeps for wider screens", () => {
    renderPlayer({ fullscreen: true });

    expect(screen.getAllByRole("slider", { name: enPlayer.controls.volume }).length).toBeGreaterThan(0);
  });

  it("hides the dock while the stage is up, so only one transport is on screen", () => {
    const { container } = renderPlayer({ fullscreen: true });

    expect(container.querySelector("[data-cy=player]")).toBeNull();
  });
});

describe("the full stage on a phone", () => {
  beforeEach(() => {
    wideScreen = false;
  });

  it("keeps the details, the track actions and the volume folded away until asked", () => {
    renderPlayer({ fullscreen: true });

    expect(screen.queryByText("FLAC 1024 kbps")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enPlayer.controls.lyrics })).not.toBeInTheDocument();
    expect(screen.queryByRole("slider", { name: enPlayer.controls.volume })).not.toBeInTheDocument();
  });

  it("keeps the playback position where it was", () => {
    renderPlayer({ fullscreen: true, positionSeconds: 65 });

    expect(screen.getByRole("slider", { name: enPlayer.controls.seek })).toBeInTheDocument();
    expect(screen.getByText("1:05")).toBeInTheDocument();
  });

  it("drives playback from the ring", async () => {
    const { actions, user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.play }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.stop }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.previous }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.next }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.shuffle }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.repeat.off }));

    expect(actions.togglePlay).toHaveBeenCalled();
    expect(actions.stop).toHaveBeenCalled();
    expect(actions.previous).toHaveBeenCalled();
    expect(actions.next).toHaveBeenCalled();
    expect(actions.toggleShuffle).toHaveBeenCalled();
    expect(actions.cycleRepeat).toHaveBeenCalled();
  });

  it("opens the details from the info corner", async () => {
    const { user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.info }));

    expect(screen.getByText("FLAC 1024 kbps")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.info })).toHaveAttribute("aria-expanded", "true");
  });

  it("folds the player controls away under the lyrics and brings them back with the lyrics still open", async () => {
    const { actions, user } = renderPlayer({ fullscreen: true, lyricsOpen: true });

    expect(screen.queryByRole("button", { name: enPlayer.controls.lyricsClose })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyricsFold }));

    await waitFor(() => expect(screen.queryByRole("button", { name: enPlayer.controls.stop })).not.toBeInTheDocument());
    expect(screen.queryByRole("slider", { name: enPlayer.controls.seek })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.lyrics })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.play })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enPlayer.controls.more })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyricsUnfold }));

    expect(screen.getByRole("button", { name: enPlayer.controls.stop })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.lyricsFold })).toBeInTheDocument();
    expect(actions.toggleLyrics).not.toHaveBeenCalled();
  });

  it("closes the open drawer when the player controls fold away", async () => {
    const { user } = renderPlayer({ fullscreen: true, lyricsOpen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.more }));
    expect(screen.getByRole("button", { name: enPlayer.controls.settings })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyricsFold }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyricsUnfold }));

    expect(screen.getByRole("button", { name: enPlayer.controls.more })).toHaveAttribute("aria-expanded", "false");
  });

  it("puts the focus on the chevron when the folded bar brings the player controls back", async () => {
    const { user } = renderPlayer({ fullscreen: true, lyricsOpen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyricsFold }));
    const bar = screen
      .getAllByRole("button", { name: new RegExp(enPlayer.controls.lyricsUnfold) })
      .find((button) => button.hasAttribute("data-player-open-track"));
    if (bar === undefined) throw new Error("the folded bar has no identity button");
    await user.click(bar);

    expect(screen.getByRole("button", { name: enPlayer.controls.lyricsFold })).toHaveFocus();
  });

  it("closes the lyrics from the folded action bar and brings the player controls back", async () => {
    const { rerender, actions, view, user } = renderPlayer({ fullscreen: true, lyricsOpen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyricsFold }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyrics }));
    expect(actions.toggleLyrics).toHaveBeenCalled();

    rerender(<Player view={{ ...view, lyricsOpen: false }} actions={actions} />);
    expect(screen.getByRole("button", { name: enPlayer.controls.stop })).toBeInTheDocument();

    rerender(<Player view={{ ...view, lyricsOpen: true }} actions={actions} />);
    expect(screen.getByRole("button", { name: enPlayer.controls.lyricsFold })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.stop })).toBeInTheDocument();
  });

  it("opens the track actions from the more corner", async () => {
    const { actions, user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.more }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyrics }));

    expect(actions.toggleLyrics).toHaveBeenCalled();
  });

  it("opens the volume from the ring", async () => {
    const { actions, user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.volumeControls }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.mute }));

    expect(screen.getByRole("slider", { name: enPlayer.controls.volume })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.volumeControls })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(actions.toggleMute).toHaveBeenCalled();
  });

  it("shows the shuffle and repeat state on their corners", () => {
    renderPlayer({ fullscreen: true, shuffle: true, repeat: "one" });

    expect(screen.getByRole("button", { name: enPlayer.controls.shuffle })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: enPlayer.controls.repeat.one })).toBeInTheDocument();
  });

  it("opens the details while the lyrics are showing", async () => {
    const { user } = renderPlayer({ fullscreen: true, lyricsOpen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.info }));

    expect(screen.getByText("FLAC 1024 kbps")).toBeInTheDocument();
  });

  it("puts the track actions right after the button that opens them, for the keyboard", async () => {
    const { user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.more }));
    await user.tab();

    expect(screen.getByRole("button", { name: enPlayer.controls.favorite })).toHaveFocus();
  });

  it("keeps one drawer open at a time, so the cover and the title stay on screen", async () => {
    const { user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.info }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.more }));

    await waitFor(() => expect(screen.queryByText("FLAC 1024 kbps")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: enPlayer.controls.lyrics })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: enPlayer.controls.volumeControls }));

    await waitFor(() =>
      expect(screen.queryByRole("button", { name: enPlayer.controls.lyrics })).not.toBeInTheDocument()
    );
    expect(screen.getByRole("slider", { name: enPlayer.controls.volume })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.info })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: enPlayer.controls.more })).toHaveAttribute("aria-expanded", "false");
  });

  it("folds a drawer away when its own button is pressed again", async () => {
    const { user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.info }));
    await user.click(screen.getByRole("button", { name: enPlayer.controls.info }));

    await waitFor(() => expect(screen.queryByText("FLAC 1024 kbps")).not.toBeInTheDocument());
  });

  it("flags the info corner while the server is converting, since the details are folded away", () => {
    renderPlayer({
      fullscreen: true,
      chain: { ...createPlayerView().chain, transcoding: true, serverLabel: "mp3 320" },
    });

    const info = screen.getByRole("button", { name: `${enPlayer.controls.info}: ${enPlayer.chain.serverConverting}` });
    expect(info.querySelector("span")).not.toBeNull();
  });

  it("flags the more corner when the sound plays on another device", () => {
    const kitchen = createPlayerDevice({ id: "kitchen", name: "Kitchen", local: false });
    renderPlayer({ fullscreen: true, activeDevice: kitchen, devices: [kitchen] });

    const more = screen.getByRole("button", {
      name: `${enPlayer.controls.more}: ${enPlayer.menu.playingOn.replace("{{device}}", "Kitchen")}`,
    });
    expect(more.querySelector("span")).not.toBeNull();
  });

  it("leaves both corners unflagged when nothing needs attention", () => {
    renderPlayer({ fullscreen: true });

    expect(screen.getByRole("button", { name: enPlayer.controls.info }).querySelector("span")).toBeNull();
    expect(screen.getByRole("button", { name: enPlayer.controls.more }).querySelector("span")).toBeNull();
  });

  it("hands the focus back to the cover on leaving, since the full screen button is hidden on a phone", async () => {
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement
    ) {
      return new DOMRect(0, 0, this.hasAttribute("data-player-open-track") ? 40 : 0, 20);
    });
    const { rerender, actions, view } = renderPlayer({ fullscreen: true });

    rerender(<Player view={{ ...view, fullscreen: false }} actions={actions} />);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: new RegExp(enPlayer.controls.openTrack) })).toHaveFocus()
    );
    rect.mockRestore();
  });
});

describe("the full stage on a phone held sideways", () => {
  beforeEach(() => {
    shortScreen = true;
  });

  it("lays the stage out like the mini player, transport first and extras folded away", () => {
    renderPlayer({ fullscreen: true });

    expect(screen.getByRole("button", { name: enPlayer.controls.play })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.mini.showControls })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: enPlayer.controls.more })).not.toBeInTheDocument();
  });

  it("leaves out the queue and the way back to the library, which the app behind already has", () => {
    const next = createPlayerTrack({ id: "aero", title: "Aerodynamic" });
    renderPlayer({
      fullscreen: true,
      queue: {
        playing: { index: 0, track: createPlayerTrack() },
        upNext: [{ index: 1, track: next }],
        autoplay: [],
        loop: [],
      },
    });

    expect(screen.queryByText(enPlayer.queue.nowPlaying)).not.toBeInTheDocument();
    expect(screen.queryByText("Aerodynamic")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enPlayer.mini.openLibrary })).not.toBeInTheDocument();
  });

  it("offers the track's extra controls but not the queue or the mode menu, which do nothing over the stage", async () => {
    const { user } = renderPlayer({ fullscreen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.mini.showControls }));

    expect(screen.getByRole("button", { name: enPlayer.controls.lyrics })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.settings })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enPlayer.queue.title })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enPlayer.controls.modes })).not.toBeInTheDocument();
  });

  it("shows the lyrics in place of the player while they are open", () => {
    renderPlayer({ fullscreen: true, lyricsOpen: true });

    expect(screen.getByRole("button", { name: enPlayer.controls.lyricsClose })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: enPlayer.mini.showControls })).not.toBeInTheDocument();
  });
});

describe("the lyrics pane", () => {
  it("says it is still fetching rather than showing nothing", () => {
    renderPlayer({ fullscreen: true, lyricsOpen: true, lyricsLoading: true });

    expect(screen.getByText(enPlayer.lyrics.loading)).toBeInTheDocument();
  });

  it("says the track has no lyrics once the fetch is done", () => {
    renderPlayer({ fullscreen: true, lyricsOpen: true });

    expect(screen.getByText(enPlayer.lyrics.empty)).toBeInTheDocument();
  });

  it("shows the reason the lyrics could not be fetched", () => {
    renderPlayer({ fullscreen: true, lyricsOpen: true, lyricsFailure: "Lyrics provider unreachable" });

    expect(screen.getByText("Lyrics provider unreachable")).toBeInTheDocument();
  });

  it("seeks to the line the listener presses when the lyrics are timed", async () => {
    const { actions, user } = renderPlayer({
      fullscreen: true,
      lyricsOpen: true,
      lyrics: {
        synced: true,
        lines: [
          { start: 0, value: "Last night I had a dream about you" },
          { start: 12_000, value: "In this dream I'm dancing right beside you" },
        ],
      },
    });

    await user.click(screen.getByRole("button", { name: "In this dream I'm dancing right beside you" }));

    expect(actions.seekTo).toHaveBeenCalledWith(12);
  });

  it("offers no seeking on lyrics that carry no timings, and says they are untimed", () => {
    renderPlayer({
      fullscreen: true,
      lyricsOpen: true,
      lyrics: { synced: false, lines: [{ start: null, value: "Last night I had a dream about you" }] },
    });

    expect(screen.getByText(enPlayer.lyrics.untimed)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Last night I had a dream about you" })).not.toBeInTheDocument();
  });

  it("closes the lyrics", async () => {
    const { actions, user } = renderPlayer({ fullscreen: true, lyricsOpen: true });

    await user.click(screen.getByRole("button", { name: enPlayer.controls.lyricsClose }));

    expect(actions.toggleLyrics).toHaveBeenCalled();
  });
});

describe("compact mode", () => {
  it("moves the bar into the header slot when the screen is wide enough", () => {
    const slot = document.createElement("div");
    slot.id = PLAYER_HEADER_SLOT_ID;
    document.body.appendChild(slot);

    renderPlayer({ mode: "compact" });

    expect(within(slot).getByText("Digital Love")).toBeInTheDocument();
    slot.remove();
  });

  it("falls back to the dock when the header has no slot to lend", () => {
    const { container } = renderPlayer({ mode: "compact" });

    expect(container.querySelector("[data-cy=player]")).not.toBeNull();
  });

  it("falls back to the dock on a screen too narrow for the header slot", () => {
    const slot = document.createElement("div");
    slot.id = PLAYER_HEADER_SLOT_ID;
    document.body.appendChild(slot);
    wideScreen = false;

    const { container } = renderPlayer({ mode: "compact" });

    expect(container.querySelector("[data-cy=player]")).not.toBeNull();
    slot.remove();
  });

  it("marks the document with the mode the player settled on", () => {
    renderPlayer({ mode: "compact" });

    expect(document.documentElement.getAttribute("data-player-mode")).toBe("normal");
  });

  it("hangs the signal chain under the header, since the dock that used to carry it is gone", () => {
    const slot = document.createElement("div");
    slot.id = PLAYER_HEADER_SLOT_ID;
    document.body.appendChild(slot);

    renderPlayer({ mode: "compact", chainVisible: true });

    expect(screen.getByText(enPlayer.chain.server)).toBeInTheDocument();
    expect(within(slot).queryByText(enPlayer.chain.server)).not.toBeInTheDocument();
    slot.remove();
  });
});

describe("the playback settings", () => {
  it("open from the bar", async () => {
    const { actions, user } = renderPlayer();

    await user.click(screen.getAllByRole("button", { name: enPlayer.controls.settings })[0] ?? document.body);

    expect(actions.toggleSettings).toHaveBeenCalled();
  });

  it("take their place in the signal chain as the EQ stage, named with its state, and open from there too", async () => {
    const { actions, user, view } = renderPlayer({ chainVisible: true });

    expect(screen.getByText(enPlayer.chain.equalizer)).toBeInTheDocument();
    const stage = screen.getByRole("button", {
      name: `${enPlayer.controls.settings}: ${view.chain.equalizerLabel}`,
    });
    await user.click(stage);

    expect(actions.toggleSettings).toHaveBeenCalled();
  });

  it("show the curve in play in the chain once the equaliser is on", () => {
    const chain = { ...createPlayerView().chain, equalizerLabel: "Rock · -5 dB", equalizerActive: true };
    renderPlayer({ chainVisible: true, chain });

    expect(screen.getByText("Rock · -5 dB")).toBeInTheDocument();
  });

  it("show the panel with a slider per band when they are open", () => {
    renderPlayer({ settingsOpen: true });

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(enPlayer.settings.title)).toBeInTheDocument();
    expect(within(dialog).getAllByRole("slider", { name: /Hz band/ })).toHaveLength(10);
  });

  it("keep the equaliser on the stage, as a chip and as a control", () => {
    renderPlayer({ fullscreen: true });

    expect(screen.getByText(enPlayer.stage.equalizerChip.replace("{{value}}", "off"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enPlayer.controls.settings })).toBeInTheDocument();
  });
});
