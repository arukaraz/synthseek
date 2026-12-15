// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { APP_ICON_LOOKUP_TIMEOUT_MS } from "../constants";
import { appIconBaseFor } from "../iconSource";

const KEY = "0123456789abcdef01234567";

function request(cookie: string | null): Request {
  return new Request("http://app.test/manifest.webmanifest", { headers: cookie === null ? {} : { cookie } });
}

function answer(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("appIconBaseFor", () => {
  it("asks the server with the visitor's cookie and answers the key's folder", async () => {
    const fetchMock = answer(200, { key: KEY });
    await expect(appIconBaseFor(request("session=abc"))).resolves.toBe(`/api/v1/app-icon/${KEY}`);
    expect(fetchMock.mock.calls[0]).toEqual([
      expect.stringContaining("/api/v1/app-icon"),
      expect.objectContaining({ headers: expect.objectContaining({ cookie: "session=abc" }) }),
    ]);
  });

  it("gives up on a server that does not answer, so the caller falls back", async () => {
    vi.useFakeTimers();
    try {
      vi.stubGlobal(
        "fetch",
        vi.fn(
          (_url: string, init: RequestInit) =>
            new Promise<Response>((_resolve, reject) => {
              init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
            })
        )
      );
      const lookup = appIconBaseFor(request("session=abc"));
      const settled = expect(lookup).rejects.toBeDefined();
      await vi.advanceTimersByTimeAsync(APP_ICON_LOOKUP_TIMEOUT_MS);
      await settled;
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not ask without a cookie", async () => {
    const fetchMock = answer(200, { key: KEY });
    await expect(appIconBaseFor(request(null))).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["a refusal", 401, { error: "AUTHENTICATION_REQUIRED" }],
    ["a key of another shape", 200, { key: "../../etc" }],
    ["a key with other characters", 200, { key: "0123456789ABCDEF01234567" }],
  ])("answers no folder for %s", async (_label, status, body) => {
    answer(status, body);
    await expect(appIconBaseFor(request("session=abc"))).resolves.toBeNull();
  });
});
