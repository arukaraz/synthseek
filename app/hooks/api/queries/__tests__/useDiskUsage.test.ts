import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  useCatalogData,
  useCoversStatus,
  useDatabaseUsage,
  useDiskUsage,
  useEmptyFolders,
  useLeftovers,
} from "../useDiskUsage";

const coversQuery = vi.fn();
const usageQuery = vi.fn();
const catalogQuery = vi.fn();
const leftoversQuery = vi.fn();
const emptyFoldersQuery = vi.fn();
const databaseQuery = vi.fn();

vi.mock("@utils/trpc", () => ({
  trpc: {
    settings: {
      disk: {
        usage: { useQuery: (input: unknown, opts: unknown) => usageQuery(input, opts) },
        covers: { useQuery: (input: unknown, opts: unknown) => coversQuery(input, opts) },
        catalogData: { useQuery: (input: unknown, opts: unknown) => catalogQuery(input, opts) },
        leftovers: { useQuery: (input: unknown, opts: unknown) => leftoversQuery(input, opts) },
        emptyFolders: { useQuery: (input: unknown, opts: unknown) => emptyFoldersQuery(input, opts) },
        database: { useQuery: (input: unknown, opts: unknown) => databaseQuery(input, opts) },
      },
    },
  },
}));

interface CoversState {
  ready: boolean;
  trimming: boolean;
}

const intervalFrom = (data: CoversState | undefined): number | false => {
  const [, options] = coversQuery.mock.calls.at(-1) ?? [];
  return options.refetchInterval({ state: { data } });
};

describe("useDiskUsage", () => {
  beforeEach(() => {
    usageQuery.mockClear();
  });

  it("asks for the usage with no input and keeps it fresh for thirty seconds", () => {
    useDiskUsage();
    const [input, options] = usageQuery.mock.calls.at(-1) ?? [];
    expect(input).toBeUndefined();
    expect(options.staleTime).toBe(30_000);
  });
});

describe("the card queries", () => {
  it.each([
    ["catalog data", useCatalogData, catalogQuery],
    ["empty folders", useEmptyFolders, emptyFoldersQuery],
    ["database", useDatabaseUsage, databaseQuery],
  ])("asks for the %s with no input and keeps it fresh for thirty seconds", (_name, hook, query) => {
    hook();
    const [input, options] = query.mock.calls.at(-1) ?? [];
    expect(input).toBeUndefined();
    expect(options.staleTime).toBe(30_000);
  });
});

describe("useLeftovers", () => {
  it("stays idle until the list is opened", () => {
    useLeftovers(false);
    expect(leftoversQuery.mock.calls.at(-1)?.[1].enabled).toBe(false);
  });

  it("fetches once the list is opened", () => {
    useLeftovers(true);
    const [input, options] = leftoversQuery.mock.calls.at(-1) ?? [];
    expect(input).toBeUndefined();
    expect(options.enabled).toBe(true);
    expect(options.staleTime).toBe(30_000);
  });
});

describe("useCoversStatus", () => {
  beforeEach(() => {
    coversQuery.mockClear();
  });

  it("does not poll once the covers are counted and nothing is being trimmed", () => {
    useCoversStatus();
    expect(intervalFrom({ ready: true, trimming: false })).toBe(false);
  });

  it("polls while the server is still counting the covers", () => {
    useCoversStatus();
    expect(intervalFrom({ ready: false, trimming: false })).toBe(3000);
  });

  it("polls while the server removes covers to fit the limit", () => {
    useCoversStatus();
    expect(intervalFrom({ ready: true, trimming: true })).toBe(3000);
  });

  it("does not poll before the first response has arrived", () => {
    useCoversStatus();
    expect(intervalFrom(undefined)).toBe(false);
  });
});
