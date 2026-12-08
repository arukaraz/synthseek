import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

interface MutationOptions {
  onError?: (error: unknown) => void;
  onSettled?: () => unknown;
}

const spies = vi.hoisted(() => {
  const captured: Record<string, MutationOptions | undefined> = {};
  return {
    captured,
    errorToast: vi.fn(),
    invalidateBatch: vi.fn<() => Promise<void>>(),
    invalidateAlbum: vi.fn<() => Promise<void>>(),
  };
});

vi.mock("@modules/errors", () => ({ errorToast: spies.errorToast }));

function procedure(name: string) {
  return {
    useMutation: (options: MutationOptions) => {
      spies.captured[name] = options;
      return { mutate: vi.fn(), isPending: false };
    },
  };
}

vi.mock("@utils/trpc", () => ({
  trpc: {
    useUtils: () => ({
      import: {
        getBatch: { invalidate: spies.invalidateBatch },
        albumGroup: { invalidate: spies.invalidateAlbum },
      },
    }),
    import: {
      matchFile: procedure("matchFile"),
      saveOwnTags: procedure("saveOwnTags"),
      keepOwnTags: procedure("keepOwnTags"),
      discardFile: procedure("discardFile"),
      discardFiles: procedure("discardFiles"),
      restoreFile: procedure("restoreFile"),
      resolveCollision: procedure("resolveCollision"),
      keepTwin: procedure("keepTwin"),
      swapTwin: procedure("swapTwin"),
      setAlbumEdition: procedure("setAlbumEdition"),
      assignAlbumTrack: procedure("assignAlbumTrack"),
      leaveAlbumGroup: procedure("leaveAlbumGroup"),
      dissolveAlbumGroup: procedure("dissolveAlbumGroup"),
      confirmBatch: procedure("confirmBatch"),
      undo: procedure("undo"),
    },
  },
}));

import {
  useAssignDropImportAlbumTrack,
  useConfirmDropImportBatch,
  useDiscardDropImportFile,
  useDiscardDropImportFiles,
  useDissolveDropImportAlbumGroup,
  useKeepDropImportOwnTags,
  useKeepDropImportTwin,
  useLeaveDropImportAlbumGroup,
  useMatchDropImportFile,
  useResolveDropImportCollision,
  useRestoreDropImportFile,
  useSaveDropImportOwnTags,
  useSetDropImportAlbumEdition,
  useSwapDropImportTwin,
  useUndoDropImport,
} from "../useDropImportSteps";

const STEPS = [
  { procedure: "matchFile", hook: useMatchDropImportFile, failure: "dropImport.matchFailed" },
  { procedure: "saveOwnTags", hook: useSaveDropImportOwnTags, failure: "dropImport.tagsFailed" },
  { procedure: "keepOwnTags", hook: useKeepDropImportOwnTags, failure: "dropImport.tagsFailed" },
  { procedure: "discardFile", hook: useDiscardDropImportFile, failure: "dropImport.discardFailed" },
  { procedure: "discardFiles", hook: useDiscardDropImportFiles, failure: "dropImport.discardFailed" },
  { procedure: "restoreFile", hook: useRestoreDropImportFile, failure: "dropImport.restoreFailed" },
  { procedure: "resolveCollision", hook: useResolveDropImportCollision, failure: "dropImport.collisionFailed" },
  { procedure: "keepTwin", hook: useKeepDropImportTwin, failure: "dropImport.twinFailed" },
  { procedure: "swapTwin", hook: useSwapDropImportTwin, failure: "dropImport.twinFailed" },
  { procedure: "setAlbumEdition", hook: useSetDropImportAlbumEdition, failure: "dropImport.albumFailed" },
  { procedure: "assignAlbumTrack", hook: useAssignDropImportAlbumTrack, failure: "dropImport.albumFailed" },
  { procedure: "leaveAlbumGroup", hook: useLeaveDropImportAlbumGroup, failure: "dropImport.albumFailed" },
  { procedure: "dissolveAlbumGroup", hook: useDissolveDropImportAlbumGroup, failure: "dropImport.albumFailed" },
  { procedure: "confirmBatch", hook: useConfirmDropImportBatch, failure: "dropImport.addFailed" },
  { procedure: "undo", hook: useUndoDropImport, failure: "dropImport.undoFailed" },
] as const;

function deferred() {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
}

describe("drop import review steps", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    for (const key of Object.keys(spies.captured)) delete spies.captured[key];
    spies.invalidateBatch.mockResolvedValue();
    spies.invalidateAlbum.mockResolvedValue();
  });

  it.each(STEPS)("$procedure toasts its own failure", ({ procedure: name, hook, failure }) => {
    renderHook(() => hook());
    const error = new Error("refused");

    spies.captured[name]?.onError?.(error);

    expect(spies.errorToast).toHaveBeenCalledWith(error, failure);
  });

  it.each(STEPS)(
    "$procedure stays pending until the upload and its albums are read again",
    async ({ procedure: name, hook }) => {
      const batch = deferred();
      const album = deferred();
      spies.invalidateBatch.mockReturnValue(batch.promise);
      spies.invalidateAlbum.mockReturnValue(album.promise);
      renderHook(() => hook());
      let settled = false;

      const refresh = Promise.resolve(spies.captured[name]?.onSettled?.()).then(() => {
        settled = true;
      });
      expect(spies.invalidateBatch).toHaveBeenCalledTimes(1);
      expect(spies.invalidateAlbum).toHaveBeenCalledTimes(1);

      batch.resolve();
      await Promise.resolve();
      await Promise.resolve();
      expect(settled).toBe(false);

      album.resolve();
      await refresh;
      expect(settled).toBe(true);
    }
  );
});
