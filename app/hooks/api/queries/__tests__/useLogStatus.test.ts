import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLogStatus } from "../useLogStatus";

const statusQuery = vi.fn();

vi.mock("@utils/trpc", () => ({
  trpc: { logs: { status: { useQuery: (input: unknown, opts: unknown) => statusQuery(input, opts) } } },
}));

const intervalFrom = (data: { trimming: boolean } | undefined): number | false => {
  const [, options] = statusQuery.mock.calls.at(-1) ?? [];
  return options.refetchInterval({ state: { data } });
};

describe("useLogStatus", () => {
  beforeEach(() => {
    statusQuery.mockClear();
  });

  it("asks for the status with no input and keeps it fresh for thirty seconds", () => {
    useLogStatus();
    const [input, options] = statusQuery.mock.calls.at(-1) ?? [];
    expect(input).toBeUndefined();
    expect(options.staleTime).toBe(30_000);
  });

  it("does not poll while nothing is being trimmed", () => {
    useLogStatus();
    expect(intervalFrom({ trimming: false })).toBe(false);
  });

  it("polls every three seconds while the server drops lines to fit the limit", () => {
    useLogStatus();
    expect(intervalFrom({ trimming: true })).toBe(3000);
  });

  it("does not poll before the first response has arrived", () => {
    useLogStatus();
    expect(intervalFrom(undefined)).toBe(false);
  });
});
