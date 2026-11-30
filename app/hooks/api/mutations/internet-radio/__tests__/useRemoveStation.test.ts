import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { FakeFollowServer, FakeServerFailure } from "@test/follow-server";

const errorToast = vi.hoisted(() => vi.fn());

vi.mock("@modules/errors", () => ({ errorToast }));

import { useRemoveStation } from "../useRemoveStation";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useRemoveStation", () => {
  it("reports the station as removed once the server has removed it", async () => {
    const server = new FakeFollowServer().on("internetRadio.remove", () => ({ removed: true }));
    const onRemoved = vi.fn<(stationId: string) => void>();
    const { result } = renderHook(() => useRemoveStation(onRemoved), { wrapper: server.wrapper() });

    act(() => result.current.mutate({ id: "jazz" }));

    await waitFor(() => expect(onRemoved).toHaveBeenCalledWith("jazz"));
    expect(server.callsTo("internetRadio.remove")[0]?.input).toEqual({ id: "jazz" });
    expect(errorToast).not.toHaveBeenCalled();
  });

  it("reports nothing and shows the error when the server could not remove it", async () => {
    const server = new FakeFollowServer().on("internetRadio.remove", () => {
      throw new FakeServerFailure("database is locked");
    });
    const onRemoved = vi.fn<(stationId: string) => void>();
    const { result } = renderHook(() => useRemoveStation(onRemoved), { wrapper: server.wrapper() });

    act(() => result.current.mutate({ id: "jazz" }));

    await waitFor(() => expect(errorToast).toHaveBeenCalledTimes(1));
    expect(onRemoved).not.toHaveBeenCalled();
  });

  it("still reports the removal when the view that asked for it has gone", async () => {
    let answer: (value: { removed: boolean }) => void = () => undefined;
    const server = new FakeFollowServer().on(
      "internetRadio.remove",
      () => new Promise<{ removed: boolean }>((resolve) => (answer = resolve))
    );
    const onRemoved = vi.fn<(stationId: string) => void>();
    const { result, unmount } = renderHook(() => useRemoveStation(onRemoved), { wrapper: server.wrapper() });

    act(() => result.current.mutate({ id: "jazz" }));
    await waitFor(() => expect(server.callsTo("internetRadio.remove")).toHaveLength(1));
    unmount();
    answer({ removed: true });

    await waitFor(() => expect(onRemoved).toHaveBeenCalledWith("jazz"));
  });
});
