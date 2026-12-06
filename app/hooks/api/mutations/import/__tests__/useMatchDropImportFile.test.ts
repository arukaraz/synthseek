import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

interface MutationOptions {
  onSuccess?: (data: { status: string }) => void;
}

const spies = vi.hoisted(() => ({
  options: { current: undefined as MutationOptions | undefined },
  success: vi.fn(),
  warning: vi.fn(),
  info: vi.fn(),
  error: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { success: spies.success, warning: spies.warning, info: spies.info, error: spies.error },
}));

vi.mock("@locale", () => ({ default: { t: (key: string) => key } }));

vi.mock("@modules/errors", () => ({ errorToast: vi.fn() }));

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({ import: { getBatch: { invalidate: vi.fn() } } }),
    import: {
      matchFile: {
        useMutation: (options: MutationOptions) => {
          spies.options.current = options;
          return { mutate: vi.fn(), isPending: false };
        },
      },
    },
  },
}));

import { useMatchDropImportFile } from "../useMatchDropImportFile";

function settle(status: string): void {
  renderHook(() => useMatchDropImportFile());
  spies.options.current?.onSuccess?.({ status });
}

describe("useMatchDropImportFile", () => {
  beforeEach(() => vi.clearAllMocks());

  it("confirms a pick only when the file went in", () => {
    settle("imported");
    settle("already_in_library");

    expect(spies.success).toHaveBeenCalledTimes(2);
    expect(spies.success).toHaveBeenCalledWith("mutations:dropImport.fileMatched");
  });

  it("warns, asks for a choice or reports a failure instead of confirming", () => {
    settle("pending_match");
    settle("awaiting_choice");
    settle("failed");

    expect(spies.warning).toHaveBeenCalledWith("mutations:dropImport.fileStillDiffers");
    expect(spies.info).toHaveBeenCalledWith("mutations:dropImport.fileNeedsChoice");
    expect(spies.error).toHaveBeenCalledWith("mutations:dropImport.matchFailed");
    expect(spies.success).not.toHaveBeenCalled();
  });
});
