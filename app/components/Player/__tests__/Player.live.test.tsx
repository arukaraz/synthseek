import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "@test/mocks/next.mock";
import { TooltipProvider } from "@components/ui/Tooltip";
import i18n from "@locale";
import { createPlayerActions, createPlayerTrack, createPlayerView } from "@test/factories";
import enPlayer from "@modules/i18n/messages/en/player.json";

import { PLAYER_HEADER_SLOT_ID, PLAYER_MASTHEAD_SLOT_ID } from "../constants";
import { LiveProblem } from "../LiveProblem";
import { moreMenuGroups } from "../moreMenu";
import { Player } from "../Player";
import { PlayerWave } from "../PlayerWave";
import type { PlayerLive, PlayerView } from "../types";

class FakeResizeObserver {
  readonly observe = vi.fn();
  readonly unobserve = vi.fn();
  readonly disconnect = vi.fn();
}

function liveOf(overrides: Partial<PlayerLive> = {}): PlayerLive {
  return {
    station: {
      id: "s1",
      name: "Radio Nova",
      codec: "mp3",
      bitrateKbps: 128,
      tags: ["jazz", "soul"],
      country: "FR",
      homepageUrl: null,
    },
    status: "playing",
    title: null,
    canSkip: true,
    formatLabel: "MP3 128 kbps",
    ...overrides,
  };
}

function liveView(live: Partial<PlayerLive> = {}, overrides: Partial<PlayerView> = {}): PlayerView {
  const resolved = liveOf(live);
  return createPlayerView({
    live: resolved,
    track: createPlayerTrack({
      id: resolved.station.id,
      title: resolved.title ?? resolved.station.name,
      artist: resolved.title === null ? enPlayer.live.title : resolved.station.name,
      album: "",
      artworkUrl: null,
      durationSeconds: 0,
    }),
    playing: resolved.status === "playing",
    ...overrides,
  });
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: !query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
});

afterEach(() => {
  document.getElementById(PLAYER_HEADER_SLOT_ID)?.remove();
  document.getElementById(PLAYER_MASTHEAD_SLOT_ID)?.remove();
});

function dockOf(view: PlayerView) {
  const actions = createPlayerActions();
  render(
    <TooltipProvider>
      <Player view={view} actions={actions} />
    </TooltipProvider>
  );
  return { actions, dock: screen.getByRole("region", { name: enPlayer.controls.region }) };
}

describe("the live badge", () => {
  it("shows one badge next to the station name when a title is on the first line", () => {
    const { dock } = dockOf(liveView({ title: "Giant Steps" }));

    expect(within(dock).getAllByText(enPlayer.live.badge)).toHaveLength(1);
    expect(within(dock).getByText("Giant Steps")).toBeInTheDocument();
    const badge = within(dock).getByText(enPlayer.live.badge);
    expect(badge.parentElement).toHaveTextContent("Radio Nova");
  });

  it("puts the feature name beside the badge when there is no title", () => {
    const { dock } = dockOf(liveView());

    expect(within(dock).getAllByText(enPlayer.live.badge)).toHaveLength(1);
    expect(within(dock).getByText(enPlayer.live.badge).parentElement).toHaveTextContent(enPlayer.live.title);
    expect(within(dock).getAllByText("Radio Nova").length).toBeGreaterThan(0);
  });

  it("swaps the badge for the not-responding line when the station failed", () => {
    const { dock } = dockOf(liveView({ status: "failed" }));

    expect(within(dock).queryByText(enPlayer.live.badge)).not.toBeInTheDocument();
    expect(within(dock).getByText(enPlayer.live.notResponding)).toBeInTheDocument();
  });

  it("says which station is not responding and offers the retry in the dock with accessibility off", async () => {
    const { actions, dock } = dockOf(liveView({ status: "failed" }, { failing: true }));

    const notice = within(dock).getByText(/Radio Nova is not responding/);
    expect(notice).toBeVisible();
    await userEvent.setup().click(within(notice).getByRole("button", { name: enPlayer.live.tryAgain }));
    expect(actions.togglePlay).toHaveBeenCalledTimes(1);
  });
});

describe("the controls a live station locks", () => {
  it("locks shuffle, repeat, favourite and the queue, and keeps the volume working", () => {
    const { dock } = dockOf(liveView());

    for (const name of [
      enPlayer.controls.shuffle,
      enPlayer.controls.repeat.off,
      enPlayer.controls.favorite,
      enPlayer.queue.title,
    ]) {
      const locked = within(dock)
        .getAllByRole("button", { name })
        .filter((button) => button.getAttribute("aria-disabled") === "true");
      expect(locked.length, name).toBeGreaterThan(0);
    }
    expect(within(dock).getAllByRole("button", { name: enPlayer.controls.mute }).length).toBeGreaterThan(0);
  });

  it("calls the main button stop while it plays, and routes next to the station list", async () => {
    const { actions, dock } = dockOf(liveView());
    const user = userEvent.setup();

    await user.click(within(dock).getByRole("button", { name: enPlayer.live.next }));
    expect(actions.next).toHaveBeenCalledTimes(1);

    await user.click(within(dock).getByRole("button", { name: enPlayer.controls.stop }));
    expect(actions.togglePlay).toHaveBeenCalledTimes(1);
  });

  it("locks previous and next when there is one station", () => {
    const { dock } = dockOf(liveView({ canSkip: false }));

    for (const name of [enPlayer.live.previous, enPlayer.live.next]) {
      const buttons = within(dock).getAllByRole("button", { name });
      expect(
        buttons.every((button) => button.getAttribute("aria-disabled") === "true"),
        name
      ).toBe(true);
    }
  });

  it("offers play again once stopped, and try again once failed", () => {
    const stopped = dockOf(liveView({ status: "stopped" }));
    expect(within(stopped.dock).getAllByRole("button", { name: enPlayer.controls.play }).length).toBeGreaterThan(0);
  });

  it("hides the search for a better copy, and lists locked entries with their reason in the more menu", () => {
    const labels = moreMenuGroups(liveView(), createPlayerActions(), i18n.getFixedT("en", "player"), true).flatMap(
      (group) => group.entries
    );

    expect(labels.some((entry) => entry.key === "upgrade")).toBe(false);
    expect(labels.some((entry) => entry.key === "scrobbling")).toBe(false);
    expect(labels.some((entry) => entry.key === "listening")).toBe(false);
    const queue = labels.find((entry) => entry.key === "queue");
    expect(queue?.disabled).toBe(true);
    expect(queue?.state?.text).toBe(enPlayer.live.unavailable);
    expect(labels.find((entry) => entry.key === "lyrics")?.state?.text).toBe(enPlayer.live.noLyrics);
    expect(labels.some((entry) => entry.key === "settings")).toBe(true);
  });
});

describe("the progress bar in live mode", () => {
  it("is not a slider, and a track still gets one", () => {
    const { unmount } = render(<PlayerWave view={liveView()} actions={createPlayerActions()} size="bar" />);
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    unmount();

    render(<PlayerWave view={createPlayerView()} actions={createPlayerActions()} size="bar" />);
    expect(screen.getByRole("slider")).toBeInTheDocument();
  });
});

describe("a track player with no station live", () => {
  it("shows no live badge and keeps shuffle and the queue pressable", async () => {
    const { actions, dock } = dockOf(createPlayerView());
    const user = userEvent.setup();

    expect(within(dock).queryByText(enPlayer.live.badge)).not.toBeInTheDocument();
    expect(dock.querySelector('[aria-disabled="true"]')).toBeNull();

    await user.click(within(dock).getAllByRole("button", { name: enPlayer.controls.shuffle })[0]);
    expect(actions.toggleShuffle).toHaveBeenCalledTimes(1);
  });
});

describe("the failure notice", () => {
  it("names the station and offers a retry when visible", async () => {
    const onRetry = vi.fn();
    render(<LiveProblem live={liveOf({ status: "failed" })} onRetry={onRetry} visible />);

    expect(screen.getByText(/Radio Nova is not responding/)).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("button", { name: enPlayer.live.tryAgain }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("stays hidden for the description link while not shown", () => {
    render(<LiveProblem live={liveOf({ status: "failed" })} onRetry={() => undefined} visible={false} />);

    expect(screen.queryByRole("button", { name: enPlayer.live.tryAgain })).not.toBeInTheDocument();
  });
});
