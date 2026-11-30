import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { z } from "zod";

import { trpc } from "@utils/trpc";

import { resyncPushFedQueries } from "../pushFedResync";
import { resetThrottledInvalidations } from "../throttledInvalidation";

vi.mock("../../../queries/requests/requestListCache", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../queries/requests/requestListCache")>()),
  trimRequestListToFirstPage: vi.fn(),
}));

const recorder = vi.hoisted(() => {
  const invalidated: string[] = [];
  const filters = new Map<string, unknown>();

  const probe = (trail: string[]): unknown =>
    new Proxy(() => undefined, {
      get: (_target, key) => (typeof key === "string" ? probe([...trail, key]) : undefined),
      apply: (_target, _self, args: unknown[]) => {
        const path = trail.slice(0, -1).join(".");
        invalidated.push(path);
        filters.set(path, args[1]);
      },
    });

  return { invalidated, filters, probe };
});

vi.mock("@utils/trpc", () => ({
  trpc: { useUtils: () => recorder.probe([]) },
}));

const PendingFilterSchema = z.object({
  predicate: z.custom<(query: { state: { data: unknown } }) => boolean>((value) => typeof value === "function"),
});

const SUBSCRIPTIONS_DIR = join(process.cwd(), "app", "hooks", "api", "subscriptions");

const CACHE_WRITE = /utils\.([A-Za-z0-9_.]+)\.(?:invalidate|setData)\(/g;

function subscriptionSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : subscriptionSources(full);
    if (!entry.name.endsWith(".ts") || entry.name === "pushFedResync.ts") return [];
    return [full];
  });
}

function pushFedQueryPaths(): string[] {
  const found = new Set<string>();
  for (const file of subscriptionSources(SUBSCRIPTIONS_DIR)) {
    for (const match of readFileSync(file, "utf8").matchAll(CACHE_WRITE)) {
      found.add(match[1]);
    }
  }
  return [...found].sort();
}

function resyncedQueryPaths(): string[] {
  resyncPushFedQueries(trpc.useUtils(), new QueryClient());
  return [...new Set(recorder.invalidated)].sort();
}

beforeEach(() => {
  resetThrottledInvalidations();
  recorder.invalidated.length = 0;
});

describe("resyncPushFedQueries", () => {
  it("invalidates the library views through the shared helper", () => {
    expect(resyncedQueryPaths()).toEqual(
      expect.arrayContaining([
        "library.getAlbums",
        "library.getArtists",
        "library.getPlaylists",
        "library.getTracks",
        "library.getCounts",
      ])
    );
  });

  it("covers every query the event handlers write to, so no surface is left without recovery", () => {
    const handlerWrites = pushFedQueryPaths();

    expect(handlerWrites.length).toBeGreaterThan(5);
    expect(handlerWrites).toContain("import.getBatch");
    expect(resyncedQueryPaths()).toEqual(expect.arrayContaining(handlerWrites));
    expect(resyncedQueryPaths()).toEqual(expect.arrayContaining(["requests.list", "requests.summary"]));
  });

  it.each([
    ["contentDetail.albumPurchaseLinks", { pending: true }, { pending: false }],
    ["contentDetail.artistSupportLinks", { pending: true }, { pending: false }],
    ["contentDetail.artistDiscography", { releaseTypesPending: true }, { releaseTypesPending: false }],
  ])("asks %s again only where the answer was still being gathered", (path, waiting, settled) => {
    resyncedQueryPaths();

    const refetches = PendingFilterSchema.parse(recorder.filters.get(path)).predicate;

    expect(refetches({ state: { data: waiting } })).toBe(true);
    expect(refetches({ state: { data: settled } })).toBe(false);
    expect(refetches({ state: { data: undefined } })).toBe(false);
  });
});
