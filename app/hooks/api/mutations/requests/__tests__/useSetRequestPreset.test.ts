import { beforeEach, describe, expect, it, vi } from "vitest";

import { useSetMemberRequestPreset } from "../useSetRequestPreset";

const spies = vi.hoisted(() => ({ forMember: vi.fn(), users: vi.fn() }));

interface MutationOptions {
  onSuccess: (data: null, variables: { userId: string }) => void;
}

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      requestPreset: { forMember: { invalidate: spies.forMember } },
      users: { list: { invalidate: spies.users } },
    }),
    requestPreset: { setForMember: { useMutation: (options: MutationOptions) => options } },
  },
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

beforeEach(() => vi.clearAllMocks());

describe("useSetMemberRequestPreset", () => {
  it("refreshes the member's preset and the member list, whose attention dots read it", () => {
    const { onSuccess } = useSetMemberRequestPreset() as unknown as MutationOptions;

    onSuccess(null, { userId: "u-7" });

    expect(spies.forMember).toHaveBeenCalledWith({ userId: "u-7" });
    expect(spies.users).toHaveBeenCalledTimes(1);
  });
});
