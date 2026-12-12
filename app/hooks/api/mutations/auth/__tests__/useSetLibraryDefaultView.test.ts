import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderHookWithProviders } from "@test/test-utils";

import { useSetLibraryDefaultView } from "../useSetLibraryDefaultView";

interface SavedUser {
  id: string;
  libraryDefaultView: "albums";
}

interface CapturedOptions {
  onSuccess: (user: SavedUser) => void;
  onError: (error: Error) => void;
}

const captured = vi.hoisted(() => ({ options: null as CapturedOptions | null }));
const setData = vi.hoisted(() => vi.fn());
const errorToast = vi.hoisted(() => vi.fn());
const toastSuccess = vi.hoisted(() => vi.fn());

vi.mock("sonner", () => ({ toast: { success: toastSuccess } }));
vi.mock("@modules/errors", () => ({ errorToast }));
vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({ auth: { me: { setData } } }),
    auth: {
      updateProfile: {
        useMutation: (options: CapturedOptions) => {
          captured.options = options;
          return { mutate: vi.fn() };
        },
      },
    },
  },
}));

function options(): CapturedOptions {
  if (captured.options === null) throw new Error("mutation not configured");
  return captured.options;
}

beforeEach(() => {
  captured.options = null;
  setData.mockReset();
  errorToast.mockReset();
  toastSuccess.mockReset();
});

describe("useSetLibraryDefaultView", () => {
  it("stores the saved user and confirms the view the library now opens on, for the account", () => {
    renderHookWithProviders(() => useSetLibraryDefaultView());
    const user: SavedUser = { id: "user-1", libraryDefaultView: "albums" };

    options().onSuccess(user);

    expect(setData).toHaveBeenCalledWith(undefined, user);
    expect(toastSuccess).toHaveBeenCalledWith("Library now opens on Albums", {
      description: "For your account, on every device.",
    });
  });

  it("reports a failed save through its own error copy", () => {
    renderHookWithProviders(() => useSetLibraryDefaultView());
    const failure = new Error("nope");

    options().onError(failure);

    expect(errorToast).toHaveBeenCalledWith(failure, "auth.defaultViewFailed");
  });
});
