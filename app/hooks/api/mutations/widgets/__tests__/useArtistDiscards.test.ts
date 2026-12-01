import { hashKey } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { builtinWidgetInput, savedWidgetInput } from "@hooks/api/queries/widgets/helpers";

import { useDiscardArtists, useResetDiscardedArtists } from "../useArtistDiscards";

interface MutationOptions {
  onSuccess?: () => Promise<unknown>;
}

interface InvalidateFilters {
  predicate?: (query: { queryHash: string }) => boolean;
}

const spies = vi.hoisted(() => ({
  invalidate: vi.fn<(input?: unknown, filters?: InvalidateFilters) => Promise<string>>(),
  captured: {} as Record<string, MutationOptions>,
}));

vi.mock("@modules/errors", () => ({ errorToast: vi.fn() }));

vi.mock("@trpc/react-query", () => ({
  getQueryKey: (_procedure: unknown, input: unknown, type: string) => [["widgets", "data"], { input, type }],
}));

function mutationFor(name: string) {
  return {
    useMutation: (options: MutationOptions) => {
      spies.captured[name] = options;
      return { mutate: vi.fn(), isPending: false };
    },
  };
}

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({ widgets: { data: { invalidate: spies.invalidate } } }),
    widgets: {
      data: {},
      discardArtists: mutationFor("discard"),
      resetDiscardedArtists: mutationFor("reset"),
    },
  },
}));

const OWN = savedWidgetInput("w1", "UTC");
const OTHER = builtinWidgetInput("artistsNext", "UTC");

function hashOf(input: unknown): string {
  return hashKey([["widgets", "data"], { input, type: "query" }]);
}

beforeEach(() => {
  vi.clearAllMocks();
  spies.captured = {};
  spies.invalidate.mockImplementation(async (input) => (input === undefined ? "every widget" : "own widget"));
});

describe("refreshing the widgets after a discard", () => {
  it("waits only for the widget that discarded, and still refreshes the others", async () => {
    renderHook(() => useDiscardArtists(OWN));

    const settled = await spies.captured.discard?.onSuccess?.();

    expect(settled).toBe("own widget");
    expect(spies.invalidate).toHaveBeenCalledWith(OWN);
    const broad = spies.invalidate.mock.calls.find(([input]) => input === undefined)?.[1];
    expect(broad?.predicate?.({ queryHash: hashOf(OWN) })).toBe(false);
    expect(broad?.predicate?.({ queryHash: hashOf(OTHER) })).toBe(true);
  });

  it("waits for every widget when it does not know its own", async () => {
    renderHook(() => useDiscardArtists(null));

    expect(await spies.captured.discard?.onSuccess?.()).toBe("every widget");
  });

  it("waits only for the widget that reset its discards, and still refreshes the others", async () => {
    renderHook(() => useResetDiscardedArtists(OWN));

    expect(await spies.captured.reset?.onSuccess?.()).toBe("own widget");
    expect(spies.invalidate).toHaveBeenCalledWith(OWN);
    expect(spies.invalidate).toHaveBeenCalledWith(
      undefined,
      expect.objectContaining({ predicate: expect.any(Function) })
    );
  });

  it("waits for every widget after a reset when it does not know its own", async () => {
    renderHook(() => useResetDiscardedArtists(null));

    expect(await spies.captured.reset?.onSuccess?.()).toBe("every widget");
    expect(spies.invalidate).toHaveBeenCalledTimes(1);
  });
});
