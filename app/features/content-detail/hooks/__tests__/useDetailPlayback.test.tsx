import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDetailPlayback } from "../useDetailPlayback";

const { playback, stage, layout, source } = vi.hoisted(() => ({
  playback: {
    playEntity: vi.fn(),
    playEntityFrom: vi.fn(),
    shuffleEntity: vi.fn(),
    enqueueEntity: vi.fn(),
    startRadio: vi.fn(),
  },
  stage: { reveal: vi.fn() },
  layout: { phone: false },
  source: { options: vi.fn() },
}));

vi.mock("@hooks/ui/useEntityPlayback", () => ({
  useEntityPlayback: (options: unknown) => {
    source.options(options);
    return playback;
  },
}));
vi.mock("@hooks/ui/player/stageOnPhone", () => ({
  onPhoneLayout: () => layout.phone,
  revealStageOnPhone: stage.reveal,
}));

const TARGET = { kind: "playlist", playlistId: "pl_1" } as const;

beforeEach(() => {
  vi.clearAllMocks();
  layout.phone = false;
});

describe("useDetailPlayback", () => {
  it("keeps the full screen player for itself, so the modal closes before it opens", () => {
    renderHook(() => useDetailPlayback(vi.fn()));

    expect(source.options).toHaveBeenCalledWith({ revealStage: false });
  });

  it.each([
    ["play", "playEntity"],
    ["shuffle", "shuffleEntity"],
    ["radio", "startRadio"],
  ] as const)("closes the modal once %s has started, then reveals the player", async (action, from) => {
    const order: string[] = [];
    playback[from].mockResolvedValue(true);
    stage.reveal.mockImplementation(() => order.push("stage"));
    const { result } = renderHook(() => useDetailPlayback(() => order.push("close")));

    await act(() => result.current[action](TARGET));

    expect(playback[from]).toHaveBeenCalledWith(TARGET);
    expect(order).toEqual(["close", "stage"]);
  });

  it("adds to the queue without closing the modal or opening the player, on a phone too", async () => {
    layout.phone = true;
    playback.enqueueEntity.mockResolvedValue(true);
    const onClose = vi.fn();
    const { result } = renderHook(() => useDetailPlayback(onClose));

    await act(() => result.current.enqueue(TARGET));

    expect(playback.enqueueEntity).toHaveBeenCalledWith(TARGET);
    expect(onClose).not.toHaveBeenCalled();
    expect(stage.reveal).not.toHaveBeenCalled();
  });

  it("leaves for the full screen player when a single track starts on a phone", async () => {
    layout.phone = true;
    const order: string[] = [];
    playback.playEntity.mockResolvedValue(true);
    stage.reveal.mockImplementation(() => order.push("stage"));
    const { result } = renderHook(() => useDetailPlayback(() => order.push("close")));

    await act(() => result.current.playTrack("tr_1"));

    expect(playback.playEntity).toHaveBeenCalledWith({ kind: "tracks", trackIds: ["tr_1"] });
    expect(order).toEqual(["close", "stage"]);
  });

  it("leaves for the full screen player when a track of a list starts on a phone", async () => {
    layout.phone = true;
    playback.playEntityFrom.mockResolvedValue(true);
    const onClose = vi.fn();
    const { result } = renderHook(() => useDetailPlayback(onClose));

    await act(() => result.current.playTrackFrom(TARGET, "tr_1"));

    expect(playback.playEntityFrom).toHaveBeenCalledWith(TARGET, "tr_1");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(stage.reveal).toHaveBeenCalledTimes(1);
  });

  it("keeps the modal open when a single track starts on a wide screen, so browsing goes on", async () => {
    playback.playEntity.mockResolvedValue(true);
    const onClose = vi.fn();
    const { result } = renderHook(() => useDetailPlayback(onClose));

    await act(() => result.current.playTrack("tr_1"));

    expect(playback.playEntity).toHaveBeenCalledWith({ kind: "tracks", trackIds: ["tr_1"] });
    expect(onClose).not.toHaveBeenCalled();
    expect(stage.reveal).not.toHaveBeenCalled();
  });

  it("stays in the modal on a phone when the single track did not start", async () => {
    layout.phone = true;
    playback.playEntity.mockResolvedValue(false);
    const onClose = vi.fn();
    const { result } = renderHook(() => useDetailPlayback(onClose));

    await act(() => result.current.playTrack("tr_1"));

    expect(onClose).not.toHaveBeenCalled();
    expect(stage.reveal).not.toHaveBeenCalled();
  });

  it("keeps the modal open when nothing started, so the reason can be read", async () => {
    layout.phone = true;
    playback.startRadio.mockResolvedValue(false);
    const onClose = vi.fn();
    const { result } = renderHook(() => useDetailPlayback(onClose));

    await act(() => result.current.radio(TARGET));

    expect(onClose).not.toHaveBeenCalled();
    expect(stage.reveal).not.toHaveBeenCalled();
  });

  describe("a surface that closes only on a phone", () => {
    it("stays open when the whole playlist starts on a wide screen", async () => {
      playback.playEntity.mockResolvedValue(true);
      const onClose = vi.fn();
      const { result } = renderHook(() => useDetailPlayback(onClose, "phone"));

      await act(() => result.current.play(TARGET));

      expect(onClose).not.toHaveBeenCalled();
      expect(stage.reveal).not.toHaveBeenCalled();
    });

    it("closes, then reveals the player, when the whole playlist starts on a phone", async () => {
      layout.phone = true;
      const order: string[] = [];
      playback.shuffleEntity.mockResolvedValue(true);
      stage.reveal.mockImplementation(() => order.push("stage"));
      const { result } = renderHook(() => useDetailPlayback(() => order.push("close"), "phone"));

      await act(() => result.current.shuffle(TARGET));

      expect(order).toEqual(["close", "stage"]);
    });
  });
});
