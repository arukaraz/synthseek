import { describe, expect, it, vi } from "vitest";

import type { HeldCopy } from "@api/__generated__/types";

import { useHeldCopy } from "../useHeldCopy";

const query = vi.hoisted(() => ({ copies: [] as HeldCopy[], loaded: true }));

vi.mock("@utils/trpc", () => ({
  trpc: {
    requests: {
      heldCopies: {
        useQuery: (_input: unknown, options: { select: (copies: HeldCopy[]) => unknown }) => ({
          data: query.loaded ? options.select(query.copies) : undefined,
        }),
      },
    },
  },
}));

const copy: HeldCopy = { userId: "ana", trackRequestId: "t1", source: "slskd", format: "mp3", bitrateKbps: 320 };

describe("useHeldCopy", () => {
  it("picks the copy held for the track, or none", () => {
    query.copies = [{ ...copy, trackRequestId: "t0" }, copy];
    query.loaded = true;

    expect(useHeldCopy("t1")).toBe(copy);
    expect(useHeldCopy("t9")).toBeNull();
  });

  it("answers nothing before the list has loaded", () => {
    query.loaded = false;

    expect(useHeldCopy("t1")).toBeNull();
  });
});
