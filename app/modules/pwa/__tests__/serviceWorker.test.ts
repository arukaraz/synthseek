import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OFFLINE_PATH } from "../constants";

const ORIGIN = "https://music.example";
const OFFLINE_BODY = "offline page";
const WORKER_SOURCE = readFileSync(join(process.cwd(), "public", "sw.js"), "utf8");

type Handler = (event: FakeEvent) => void;

interface FakeEvent {
  request?: { mode: string; url: string };
  preloadResponse?: Promise<Response | undefined>;
  respondWith: (answer: Promise<Response>) => void;
  waitUntil: (work: Promise<unknown>) => void;
}

interface Worker {
  handlers: Map<string, Handler>;
  fetch: ReturnType<typeof vi.fn>;
  cacheNames: Set<string>;
  added: string[];
}

function loadWorker(): Worker {
  const handlers = new Map<string, Handler>();
  const stored = new Map<string, Response>();
  const cacheNames = new Set<string>();
  const added: string[] = [];
  const fetch = vi.fn();
  const cache = {
    add: async (request: Request) => {
      const { pathname } = new URL(request.url);
      added.push(pathname);
      stored.set(pathname, new Response(OFFLINE_BODY));
    },
    match: async (path: string) => stored.get(path)?.clone(),
  };
  const caches = {
    open: async (name: string) => {
      cacheNames.add(name);
      return cache;
    },
    keys: async () => Array.from(cacheNames),
    delete: async (name: string) => cacheNames.delete(name),
  };
  const self = {
    location: new URL(ORIGIN),
    addEventListener: (type: string, handler: Handler) => handlers.set(type, handler),
    skipWaiting: () => undefined,
    registration: { navigationPreload: { enable: async () => undefined } },
    clients: { claim: async () => undefined },
  };
  class AbsoluteRequest extends Request {
    constructor(input: string, init?: RequestInit) {
      super(new URL(input, ORIGIN), init);
    }
  }
  runInNewContext(WORKER_SOURCE, { self, caches, fetch, Request: AbsoluteRequest, Response, URL, Set, Promise });
  return { handlers, fetch, cacheNames, added };
}

async function dispatch(worker: Worker, type: string, event: Partial<FakeEvent>): Promise<Response | undefined> {
  let answer: Promise<Response> | undefined;
  const pending: Promise<unknown>[] = [];
  worker.handlers.get(type)?.({
    respondWith: (value) => {
      answer = value;
    },
    waitUntil: (work) => {
      pending.push(work);
    },
    ...event,
  });
  const response = await answer;
  await Promise.all(pending);
  return response;
}

function navigation(path: string, mode = "navigate"): Partial<FakeEvent> {
  return { request: { mode, url: `${ORIGIN}${path}` }, preloadResponse: Promise.resolve(undefined) };
}

describe("the service worker", () => {
  let worker: Worker;

  beforeEach(async () => {
    worker = loadWorker();
    await dispatch(worker, "install", {});
  });

  it("keeps the offline page from the moment it installs", () => {
    expect(worker.added).toEqual([OFFLINE_PATH]);
    expect(existsSync(join(process.cwd(), "app", OFFLINE_PATH, "route.ts"))).toBe(true);
  });

  it("answers a page from the network while the server is up", async () => {
    worker.fetch.mockResolvedValue(new Response("library"));
    const response = await dispatch(worker, "fetch", navigation("/library"));
    expect(await response?.text()).toBe("library");
  });

  it("refreshes the offline page after a page loads, so it follows the reader's language", async () => {
    worker.fetch.mockResolvedValue(new Response("library"));
    await dispatch(worker, "fetch", navigation("/library"));
    expect(worker.added).toEqual([OFFLINE_PATH, OFFLINE_PATH]);
  });

  it("uses the preloaded page instead of fetching it again", async () => {
    const response = await dispatch(worker, "fetch", {
      ...navigation("/library"),
      preloadResponse: Promise.resolve(new Response("preloaded")),
    });
    expect(await response?.text()).toBe("preloaded");
    expect(worker.fetch).not.toHaveBeenCalled();
  });

  it("shows the offline page when the network fails", async () => {
    worker.fetch.mockRejectedValue(new TypeError("Failed to fetch"));
    const response = await dispatch(worker, "fetch", navigation("/"));
    expect(await response?.text()).toBe(OFFLINE_BODY);
  });

  it.each([502, 503, 504, 522, 530])(
    "shows the offline page when a proxy answers %i for a server that is down",
    async (status) => {
      worker.fetch.mockResolvedValue(new Response("bad gateway", { status }));
      const response = await dispatch(worker, "fetch", navigation("/"));
      expect(await response?.text()).toBe(OFFLINE_BODY);
    }
  );

  it("passes the app's own error pages through", async () => {
    worker.fetch.mockResolvedValue(new Response("not found", { status: 404 }));
    const response = await dispatch(worker, "fetch", navigation("/nowhere"));
    expect(response?.status).toBe(404);
  });

  it.each([
    ["an image or the audio stream", navigation("/api/v1/stream/1", "no-cors")],
    ["an API page opened directly", navigation("/api/v1/health")],
    ["another site", { request: { mode: "navigate", url: "https://elsewhere.example/" } }],
  ])("leaves %s to the browser", async (_label, event) => {
    const response = await dispatch(worker, "fetch", event);
    expect(response).toBeUndefined();
    expect(worker.fetch).not.toHaveBeenCalled();
  });

  it("drops the offline caches of older versions when it activates", async () => {
    worker.cacheNames.add("synthseek-offline-v0");
    worker.cacheNames.add("unrelated");
    await dispatch(worker, "activate", {});
    expect(Array.from(worker.cacheNames).sort()).toEqual(["synthseek-offline-v1", "unrelated"]);
  });
});
