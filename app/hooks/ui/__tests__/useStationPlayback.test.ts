import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RadioStation } from "@hooks/api/queries/internet-radio/types";

const player = vi.hoisted(() => ({
  playStations: vi.fn(),
  togglePlay: vi.fn(),
  revealStage: vi.fn(),
  live: null as { stationId: string; status: string } | null,
}));

vi.mock("@hooks/ui/player", () => ({
  playerActions: { playStations: player.playStations, togglePlay: player.togglePlay },
  useLiveStation: () => player.live,
}));
vi.mock("@hooks/ui/player/stageOnPhone", () => ({ revealStageOnPhone: player.revealStage }));

import { useStationPlayback } from "../useStationPlayback";

function station(id: string): RadioStation {
  return { id } as RadioStation;
}

const STATIONS = [station("s1"), station("s2")];

beforeEach(() => {
  vi.clearAllMocks();
  player.live = null;
});

describe("useStationPlayback", () => {
  it("tunes in, then opens the full screen player", () => {
    const order: string[] = [];
    player.playStations.mockImplementation(() => order.push("play"));
    player.revealStage.mockImplementation(() => order.push("stage"));
    const { result } = renderHook(() => useStationPlayback());

    result.current.toggleStation(STATIONS, "s2");

    expect(player.playStations).toHaveBeenCalledWith(STATIONS, 1);
    expect(order).toEqual(["play", "stage"]);
  });

  it("pauses the station already on air without opening the full screen player", () => {
    player.live = { stationId: "s1", status: "playing" };
    const { result } = renderHook(() => useStationPlayback());

    result.current.toggleStation(STATIONS, "s1");

    expect(player.togglePlay).toHaveBeenCalledTimes(1);
    expect(player.revealStage).not.toHaveBeenCalled();
  });

  it("opens nothing for a station that is not in the list", () => {
    const { result } = renderHook(() => useStationPlayback());

    result.current.toggleStation(STATIONS, "gone");

    expect(player.playStations).not.toHaveBeenCalled();
    expect(player.revealStage).not.toHaveBeenCalled();
  });
});
