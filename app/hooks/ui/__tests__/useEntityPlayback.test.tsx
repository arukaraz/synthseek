import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PlayerTrack } from "@components/Player";
import enPlayer from "@modules/i18n/messages/en/player.json";

interface PlayableResult {
  items: { id: string }[];
  truncated: boolean;
}

const api = vi.hoisted(() => ({
  fetchPlayable: vi.fn(async (): Promise<PlayableResult> => ({ items: [], truncated: false })),
}));

vi.mock("@hooks/api", () => ({ usePlayableTracksFetcher: () => api.fetchPlayable }));

const player = vi.hoisted(() => ({
  playQueue: vi.fn(),
  playShuffled: vi.fn(),
  addToQueue: vi.fn(() => ({ added: 1, skipped: 0, full: false })),
  startStation: vi.fn(async () => undefined),
  radioStarter: vi.fn(),
  revealStage: vi.fn(),
  chooseSource: vi.fn(async (tracks: readonly { id: string }[]): Promise<{ id: string }[] | null> => [...tracks]),
}));

vi.mock("@hooks/ui/player", () => ({
  playerActions: { playQueue: player.playQueue, playShuffled: player.playShuffled, addToQueue: player.addToQueue },
  playerTrackFrom: (item: { id: string }) => ({ id: item.id, title: `Title ${item.id}` }),
  tracksFromChosenSource: player.chooseSource,
  useStartRadio: (options: unknown) => {
    player.radioStarter(options);
    return player.startStation;
  },
}));

vi.mock("@hooks/ui/player/stageOnPhone", () => ({ revealStageOnPhone: player.revealStage }));

const toast = vi.hoisted(() => ({ info: vi.fn(), error: vi.fn(), success: vi.fn() }));

vi.mock("sonner", () => ({ toast }));

import { useEntityPlayback } from "../useEntityPlayback";

const TARGET = { kind: "album", albumExternalId: "album-1" } as const;

beforeEach(() => {
  vi.clearAllMocks();
  api.fetchPlayable.mockResolvedValue({ items: [{ id: "t1" }, { id: "t2" }], truncated: false });
  player.addToQueue.mockReturnValue({ added: 1, skipped: 0, full: false });
  player.chooseSource.mockImplementation(async (tracks) => [...tracks]);
});

describe("choosing where an album or artist plays from", () => {
  it("asks for an album and plays the queue the listener's choice made", async () => {
    player.chooseSource.mockResolvedValue([{ id: "t2" }]);
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.playEntity(TARGET)).resolves.toBe(true);

    expect(player.chooseSource).toHaveBeenCalledWith([
      expect.objectContaining({ id: "t1" }),
      expect.objectContaining({ id: "t2" }),
    ]);
    expect(player.playQueue).toHaveBeenCalledWith([{ id: "t2" }], 0);
  });

  it("asks for an artist too", async () => {
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.playEntity({ kind: "artist", artist: "Air" });

    expect(player.chooseSource).toHaveBeenCalled();
    expect(player.playQueue).toHaveBeenCalled();
  });

  it("never asks for a playlist, which plays as it is", async () => {
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.playEntity({ kind: "playlist", playlistId: "pl1" });

    expect(player.chooseSource).not.toHaveBeenCalled();
    expect(player.playQueue).toHaveBeenCalledWith(
      [expect.objectContaining({ id: "t1" }), expect.objectContaining({ id: "t2" })],
      0
    );
  });

  it("plays nothing when the listener closes the question", async () => {
    player.chooseSource.mockResolvedValue(null);
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.playEntity(TARGET);

    expect(player.playQueue).not.toHaveBeenCalled();
  });
});

describe("shuffling a whole artist or playlist", () => {
  it("hands the playlist's tracks to the player to shuffle, never playing them in order", async () => {
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.shuffleEntity({ kind: "playlist", playlistId: "pl1" });

    expect(player.playShuffled).toHaveBeenCalledWith([
      expect.objectContaining({ id: "t1" }),
      expect.objectContaining({ id: "t2" }),
    ]);
    expect(player.playQueue).not.toHaveBeenCalled();
  });

  it("shuffles an artist from the copy the listener chose to play", async () => {
    player.chooseSource.mockResolvedValue([{ id: "t2" }]);
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.shuffleEntity({ kind: "artist", artist: "Air" });

    expect(player.playShuffled).toHaveBeenCalledWith([{ id: "t2" }]);
  });

  it("shuffles nothing when nothing in it can be played", async () => {
    api.fetchPlayable.mockResolvedValue({ items: [], truncated: false });
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.shuffleEntity({ kind: "playlist", playlistId: "pl1" });

    expect(player.playShuffled).not.toHaveBeenCalled();
  });
});

describe("playing a whole album or playlist", () => {
  it("fetches its tracks and plays them from the top", async () => {
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.playEntity(TARGET);

    expect(api.fetchPlayable).toHaveBeenCalledWith(TARGET);
    expect(player.playQueue).toHaveBeenCalledWith(
      [expect.objectContaining({ id: "t1" }), expect.objectContaining({ id: "t2" })],
      0
    );
  });

  it("says so rather than starting an empty queue when nothing in it can be played", async () => {
    api.fetchPlayable.mockResolvedValue({ items: [], truncated: false });
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.playEntity(TARGET)).resolves.toBe(false);

    expect(toast.info).toHaveBeenCalledWith(enPlayer.queue.nothingPlayable);
    expect(player.playQueue).not.toHaveBeenCalled();
  });

  it("warns that only part of it fitted", async () => {
    api.fetchPlayable.mockResolvedValue({ items: [{ id: "t1" }], truncated: true });
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.playEntity(TARGET);

    expect(toast.info).toHaveBeenCalledWith(enPlayer.queue.truncated.replace("{{count}}", "1"));
    expect(player.playQueue).toHaveBeenCalled();
  });

  it("reports a fetch that failed rather than leaving the press silent", async () => {
    api.fetchPlayable.mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.playEntity(TARGET);

    expect(toast.error).toHaveBeenCalledWith(enPlayer.queue.loadFailed);
    expect(player.playQueue).not.toHaveBeenCalled();
  });

  it("ignores a second press while the first is still fetching", async () => {
    const waiting: ((value: PlayableResult) => void)[] = [];
    api.fetchPlayable.mockImplementation(
      () =>
        new Promise<PlayableResult>((resolve) => {
          waiting.push(resolve);
        })
    );
    const { result } = renderHook(() => useEntityPlayback());

    const first = result.current.playEntity(TARGET);
    const second = result.current.playEntity(TARGET);
    waiting.forEach((resolve) => resolve({ items: [{ id: "t1" }], truncated: false }));
    await Promise.all([first, second]);

    expect(api.fetchPlayable).toHaveBeenCalledTimes(1);
  });

  it("still takes a press for a different album while one is in flight", async () => {
    const waiting: ((value: PlayableResult) => void)[] = [];
    api.fetchPlayable.mockImplementation(
      () =>
        new Promise<PlayableResult>((resolve) => {
          waiting.push(resolve);
        })
    );
    const { result } = renderHook(() => useEntityPlayback());

    const first = result.current.playEntity(TARGET);
    const other = result.current.playEntity({ kind: "album", albumExternalId: "album-2" });
    waiting.forEach((resolve) => resolve({ items: [{ id: "t1" }], truncated: false }));
    await Promise.all([first, other]);

    expect(api.fetchPlayable).toHaveBeenCalledTimes(2);
  });
});

describe("adding a whole album or playlist to the queue", () => {
  it("adds its tracks and says how many went in", async () => {
    player.addToQueue.mockReturnValue({ added: 2, skipped: 0, full: false });
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.enqueueEntity(TARGET)).resolves.toBe(true);

    expect(toast.success).toHaveBeenCalledWith(enPlayer.queue.added_other.replace("{{count}}", "2"));
  });

  it("says the queue is full rather than silently dropping the tracks", async () => {
    player.addToQueue.mockReturnValue({ added: 0, skipped: 2, full: true });
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.enqueueEntity(TARGET)).resolves.toBe(false);

    expect(toast.info).toHaveBeenCalledWith(enPlayer.queue.full);
  });

  it("says nothing was added when the queue already held every track", async () => {
    player.addToQueue.mockReturnValue({ added: 0, skipped: 2, full: false });
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.enqueueEntity(TARGET)).resolves.toBe(false);

    expect(toast.info).toHaveBeenCalledWith(enPlayer.queue.nothingAdded);
  });

  it("adds nothing when the album holds nothing playable", async () => {
    api.fetchPlayable.mockResolvedValue({ items: [], truncated: false });
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.enqueueEntity(TARGET)).resolves.toBe(false);

    expect(player.addToQueue).not.toHaveBeenCalled();
  });
});

describe("adding tracks the page already holds", () => {
  const onPage: PlayerTrack = {
    id: "t9",
    title: "Song",
    artist: "Air",
    album: "Moon Safari",
    albumId: "al1",
    durationSeconds: 200,
    format: "flac",
    bitrateKbps: 900,
    lossless: true,
    tone: "primary",
    artworkUrl: null,
    replayGain: { trackGain: null, albumGain: null, trackPeak: null, albumPeak: null },
    sources: [{ key: "jellyfin", format: "flac", bitrateKbps: 900 }],
  };

  it("adds them as given, without fetching them again", () => {
    const { result } = renderHook(() => useEntityPlayback());

    expect(result.current.enqueueTracks([onPage])).toBe(true);

    expect(player.addToQueue).toHaveBeenCalledWith([onPage]);
    expect(api.fetchPlayable).not.toHaveBeenCalled();
  });

  it("says nothing is playable rather than queueing an empty list", () => {
    const { result } = renderHook(() => useEntityPlayback());

    expect(result.current.enqueueTracks([])).toBe(false);

    expect(player.addToQueue).not.toHaveBeenCalled();
    expect(toast.info).toHaveBeenCalledWith(enPlayer.queue.nothingPlayable);
  });
});

describe("adding several albums to the queue at once", () => {
  const SECOND = { kind: "album", albumExternalId: "album-2" } as const;

  it("loads every album and adds all their tracks in one go, with one toast", async () => {
    api.fetchPlayable
      .mockResolvedValueOnce({ items: [{ id: "t1" }], truncated: false })
      .mockResolvedValueOnce({ items: [{ id: "t2" }, { id: "t3" }], truncated: false });
    player.addToQueue.mockReturnValue({ added: 3, skipped: 0, full: false });
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.enqueueEntities([TARGET, SECOND])).resolves.toBe(true);

    expect(api.fetchPlayable).toHaveBeenNthCalledWith(1, TARGET);
    expect(api.fetchPlayable).toHaveBeenNthCalledWith(2, SECOND);
    expect(player.addToQueue).toHaveBeenCalledTimes(1);
    expect(player.addToQueue).toHaveBeenCalledWith([
      expect.objectContaining({ id: "t1" }),
      expect.objectContaining({ id: "t2" }),
      expect.objectContaining({ id: "t3" }),
    ]);
    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it("adds nothing and reports the failure when any album fails to load", async () => {
    api.fetchPlayable
      .mockResolvedValueOnce({ items: [{ id: "t1" }], truncated: false })
      .mockRejectedValueOnce(new Error("boom"));
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.enqueueEntities([TARGET, SECOND])).resolves.toBe(false);

    expect(player.addToQueue).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(enPlayer.queue.loadFailed);
  });

  it("says nothing is playable when none of the albums has a playable track", async () => {
    api.fetchPlayable.mockResolvedValue({ items: [], truncated: false });
    const { result } = renderHook(() => useEntityPlayback());

    await expect(result.current.enqueueEntities([TARGET, SECOND])).resolves.toBe(false);

    expect(player.addToQueue).not.toHaveBeenCalled();
    expect(toast.info).toHaveBeenCalledWith(enPlayer.queue.nothingPlayable);
  });
});

describe("starting a radio from an album, artist or playlist", () => {
  it("hands the target to the station starter with no seed track, since the station itself leads", async () => {
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.startRadio(TARGET);

    expect(player.startStation).toHaveBeenCalledWith(TARGET, null);
    expect(api.fetchPlayable).not.toHaveBeenCalled();
  });

  it("lets the station starter open the full screen player unless the caller keeps that for itself", () => {
    renderHook(() => useEntityPlayback());
    renderHook(() => useEntityPlayback({ revealStage: false }));

    expect(player.radioStarter).toHaveBeenNthCalledWith(1, { revealStage: true });
    expect(player.radioStarter).toHaveBeenLastCalledWith({ revealStage: false });
  });
});

describe("opening the full screen player once playback starts", () => {
  it.each([
    ["playEntity", (hook: ReturnType<typeof useEntityPlayback>) => hook.playEntity(TARGET)],
    ["playEntityFrom", (hook: ReturnType<typeof useEntityPlayback>) => hook.playEntityFrom(TARGET, "t2")],
    ["shuffleEntity", (hook: ReturnType<typeof useEntityPlayback>) => hook.shuffleEntity(TARGET)],
  ] as const)("reveals it after %s hands the queue to the player", async (_name, start) => {
    const order: string[] = [];
    player.playQueue.mockImplementation(() => order.push("play"));
    player.playShuffled.mockImplementation(() => order.push("play"));
    player.revealStage.mockImplementation(() => order.push("stage"));
    const { result } = renderHook(() => useEntityPlayback());

    await start(result.current);

    expect(order).toEqual(["play", "stage"]);
  });

  it("leaves it closed when nothing could be played", async () => {
    api.fetchPlayable.mockResolvedValue({ items: [], truncated: false });
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.playEntity(TARGET);
    await result.current.shuffleEntity(TARGET);

    expect(player.revealStage).not.toHaveBeenCalled();
  });

  it("leaves it closed when tracks only join the queue", async () => {
    const { result } = renderHook(() => useEntityPlayback());

    await result.current.enqueueEntity(TARGET);

    expect(player.addToQueue).toHaveBeenCalled();
    expect(player.revealStage).not.toHaveBeenCalled();
  });

  it("leaves it to a caller that sequences its own exit", async () => {
    const { result } = renderHook(() => useEntityPlayback({ revealStage: false }));

    await result.current.playEntity(TARGET);
    await result.current.shuffleEntity(TARGET);

    expect(player.playQueue).toHaveBeenCalled();
    expect(player.revealStage).not.toHaveBeenCalled();
  });
});
