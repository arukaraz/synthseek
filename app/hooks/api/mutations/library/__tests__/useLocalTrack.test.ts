import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface MutationOptions {
  onError?: (error: unknown) => void;
  onSettled?: (result: unknown, error: unknown) => void;
}

const spies = vi.hoisted(() => {
  const captured: Record<string, MutationOptions | undefined> = {};
  return {
    captured,
    errorToast: vi.fn(),
    invalidateViews: vi.fn(),
    invalidateLocal: vi.fn(),
    fetch: vi.fn<(url: string, init: RequestInit) => Promise<Response>>(),
  };
});

vi.mock("@modules/errors", () => ({ errorToast: spies.errorToast }));

vi.mock("../../../subscriptions/shared/libraryInvalidation", () => ({
  invalidateLibraryViewsNow: spies.invalidateViews,
}));

function procedure(name: string) {
  return {
    useMutation: (options: MutationOptions) => {
      spies.captured[name] = options;
      return { mutate: vi.fn(), isPending: false };
    },
  };
}

const utils = { library: { local: { invalidate: spies.invalidateLocal } } };

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => utils,
    library: { local: { link: procedure("link"), join: procedure("join"), editTags: procedure("editTags") } },
  },
}));

import { useEditLocalTags, useJoinLocalTrack, useLinkLocalTrack, useLocalCoverUpload } from "../useLocalTrack";

function optionsOf(name: string): MutationOptions {
  const options = spies.captured[name];
  if (options === undefined) throw new Error(`${name} was never wired`);
  return options;
}

const image = new File(["img"], "cover.png", { type: "image/png" });

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", spies.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe.each([
  ["link", useLinkLocalTrack],
  ["join", useJoinLocalTrack],
] as const)("the %s mutation, which ends the song as a local one", (name, useHook) => {
  it("reads the library again once it worked, and asks nothing more about the local song that is gone", () => {
    renderHook(() => useHook());
    optionsOf(name).onSettled?.({ trackId: "trk-1" }, null);

    expect(spies.invalidateViews).toHaveBeenCalledWith(utils);
    expect(spies.invalidateLocal.mock.calls).toEqual([[undefined, { refetchType: "none" }]]);
  });

  it("reads the library and the local song again once it was refused, since the song is still there", () => {
    renderHook(() => useHook());
    optionsOf(name).onSettled?.(undefined, { data: { appCode: "LOCAL_TRACK_JOIN_BUSY" } });

    expect(spies.invalidateViews).toHaveBeenCalledWith(utils);
    expect(spies.invalidateLocal.mock.calls).toEqual([[]]);
  });
});

describe("the editTags mutation, which leaves the song a local one", () => {
  it("reads the library and the local song again once it settles, whatever the outcome", () => {
    renderHook(() => useEditLocalTags());
    optionsOf("editTags").onSettled?.(undefined, null);

    expect(spies.invalidateViews).toHaveBeenCalledWith(utils);
    expect(spies.invalidateLocal.mock.calls).toEqual([[]]);
    expect(spies.errorToast).not.toHaveBeenCalled();
  });
});

describe.each([
  ["link", useLinkLocalTrack, "localTrack.linkFailed"],
  ["join", useJoinLocalTrack, "localTrack.joinFailed"],
  ["editTags", useEditLocalTags, "localTrack.tagsFailed"],
] as const)("the %s mutation", (name, useHook, fallback) => {
  it("toasts a refusal with its own fallback", () => {
    renderHook(() => useHook());
    const refusal = { data: { appCode: "LOCAL_TRACK_JOIN_BUSY" } };
    optionsOf(name).onError?.(refusal);

    expect(spies.errorToast).toHaveBeenCalledWith(refusal, fallback);
    expect(spies.invalidateViews).not.toHaveBeenCalled();
  });
});

describe("useLocalCoverUpload", () => {
  it("posts the image to the song's cover address and reads the library again", async () => {
    spies.fetch.mockResolvedValue(new Response("{}", { status: 200 }));
    const { result } = renderHook(() => useLocalCoverUpload());

    const stored = await act(() => result.current.upload("trk 1/x", image));

    expect(stored).toBe(true);
    const [url, init] = spies.fetch.mock.calls[0];
    expect(url).toBe("/api/v1/local-covers/tracks/trk%201%2Fx");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("include");
    expect(init.body instanceof FormData ? init.body.get("cover") : null).toBeInstanceOf(File);
    expect(spies.errorToast).not.toHaveBeenCalled();
    expect(spies.invalidateViews).toHaveBeenCalledTimes(1);
    expect(spies.invalidateLocal).toHaveBeenCalledTimes(1);
    expect(result.current.isUploading).toBe(false);
  });

  it("toasts the code the server refused with", async () => {
    spies.fetch.mockResolvedValue(new Response(JSON.stringify({ error: "LOCAL_TRACK_FILE_SHARED" }), { status: 409 }));
    const { result } = renderHook(() => useLocalCoverUpload());

    const stored = await act(() => result.current.upload("trk-1", image));

    expect(stored).toBe(false);
    expect(spies.errorToast).toHaveBeenCalledWith(
      { data: { appCode: "LOCAL_TRACK_FILE_SHARED" } },
      "localTrack.coverFailed"
    );
    expect(spies.invalidateViews).toHaveBeenCalledTimes(1);
  });

  it("falls back to the plain failure for a body with no error code", async () => {
    spies.fetch.mockResolvedValue(new Response("<html>bad gateway</html>", { status: 502 }));
    const { result } = renderHook(() => useLocalCoverUpload());

    const stored = await act(() => result.current.upload("trk-1", image));

    expect(stored).toBe(false);
    expect(spies.errorToast).toHaveBeenCalledWith({ data: { appCode: null } }, "localTrack.coverFailed");
  });

  it("reports a request that never reached the server", async () => {
    spies.fetch.mockRejectedValue(new TypeError("network down"));
    const { result } = renderHook(() => useLocalCoverUpload());

    const stored = await act(() => result.current.upload("trk-1", image));

    expect(stored).toBe(false);
    expect(spies.errorToast).toHaveBeenCalledWith(null, "localTrack.coverFailed");
    expect(result.current.isUploading).toBe(false);
  });
});
