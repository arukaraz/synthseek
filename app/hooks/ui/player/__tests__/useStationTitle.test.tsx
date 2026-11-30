import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LiveStationSnapshot } from "../types";

const live = vi.hoisted(() => ({ current: null as LiveStationSnapshot | null }));
const nowPlaying = vi.hoisted(() => ({
  data: undefined as { title: string | null } | undefined,
  updatedAt: 0,
}));
const setStationTitle = vi.hoisted(() => vi.fn());
const queryFor = vi.hoisted(() => vi.fn());

vi.mock("../useLiveStation", () => ({ useLiveStation: () => live.current }));
vi.mock("../usePlayer", () => ({ playerActions: { setStationTitle } }));
vi.mock("@hooks/api/queries/internet-radio/useStationNowPlaying", () => ({
  useStationNowPlaying: (id: string | null) => {
    queryFor(id);
    return { data: id === null ? undefined : nowPlaying.data, dataUpdatedAt: nowPlaying.updatedAt };
  },
}));

import { useStationTitle } from "../useStationTitle";

beforeEach(() => {
  vi.clearAllMocks();
  live.current = null;
  nowPlaying.data = undefined;
  nowPlaying.updatedAt = 0;
});

describe("useStationTitle", () => {
  it("asks for nothing and sets nothing while no station is on", () => {
    renderHook(() => useStationTitle());

    expect(queryFor).toHaveBeenLastCalledWith(null);
    expect(setStationTitle).not.toHaveBeenCalled();
  });

  it("polls only while the station is connecting or playing", () => {
    live.current = { stationId: "s1", status: "connecting" };
    const { rerender } = renderHook(() => useStationTitle());
    expect(queryFor).toHaveBeenLastCalledWith("s1");

    live.current = { stationId: "s1", status: "playing" };
    rerender();
    expect(queryFor).toHaveBeenLastCalledWith("s1");

    live.current = { stationId: "s1", status: "failed" };
    rerender();
    expect(queryFor).toHaveBeenLastCalledWith(null);
  });

  it("hands the title on air to the player for that station", () => {
    live.current = { stationId: "s1", status: "playing" };
    nowPlaying.data = { title: "Artist - Song" };
    nowPlaying.updatedAt = 1;

    renderHook(() => useStationTitle());

    expect(setStationTitle).toHaveBeenCalledWith("s1", "Artist - Song");
  });

  it("hands over a cleared title too, and a fresh answer with the same title again", () => {
    live.current = { stationId: "s1", status: "playing" };
    nowPlaying.data = { title: null };
    nowPlaying.updatedAt = 1;
    const { rerender } = renderHook(() => useStationTitle());
    expect(setStationTitle).toHaveBeenLastCalledWith("s1", null);

    nowPlaying.updatedAt = 2;
    rerender();
    expect(setStationTitle).toHaveBeenCalledTimes(2);
  });

  it("does not set a title before the first answer arrives", () => {
    live.current = { stationId: "s1", status: "connecting" };

    renderHook(() => useStationTitle());

    expect(setStationTitle).not.toHaveBeenCalled();
  });
});
