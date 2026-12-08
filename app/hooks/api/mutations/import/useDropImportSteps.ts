import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

type TrpcUtils = ReturnType<typeof trpc.useUtils>;

function refreshBatch(utils: TrpcUtils): Promise<unknown> {
  return Promise.all([utils.import.getBatch.invalidate(), utils.import.albumGroup.invalidate()]);
}

export function useMatchDropImportFile() {
  const utils = trpc.useUtils();
  return trpc.import.matchFile.useMutation({
    onError: (error) => errorToast(error, "dropImport.matchFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useSaveDropImportOwnTags() {
  const utils = trpc.useUtils();
  return trpc.import.saveOwnTags.useMutation({
    onError: (error) => errorToast(error, "dropImport.tagsFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useKeepDropImportOwnTags() {
  const utils = trpc.useUtils();
  return trpc.import.keepOwnTags.useMutation({
    onError: (error) => errorToast(error, "dropImport.tagsFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useDiscardDropImportFile() {
  const utils = trpc.useUtils();
  return trpc.import.discardFile.useMutation({
    onError: (error) => errorToast(error, "dropImport.discardFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useDiscardDropImportFiles() {
  const utils = trpc.useUtils();
  return trpc.import.discardFiles.useMutation({
    onError: (error) => errorToast(error, "dropImport.discardFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useRestoreDropImportFile() {
  const utils = trpc.useUtils();
  return trpc.import.restoreFile.useMutation({
    onError: (error) => errorToast(error, "dropImport.restoreFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useResolveDropImportCollision() {
  const utils = trpc.useUtils();
  return trpc.import.resolveCollision.useMutation({
    onError: (error) => errorToast(error, "dropImport.collisionFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useKeepDropImportTwin() {
  const utils = trpc.useUtils();
  return trpc.import.keepTwin.useMutation({
    onError: (error) => errorToast(error, "dropImport.twinFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useSwapDropImportTwin() {
  const utils = trpc.useUtils();
  return trpc.import.swapTwin.useMutation({
    onError: (error) => errorToast(error, "dropImport.twinFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useSetDropImportAlbumEdition() {
  const utils = trpc.useUtils();
  return trpc.import.setAlbumEdition.useMutation({
    onError: (error) => errorToast(error, "dropImport.albumFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useAssignDropImportAlbumTrack() {
  const utils = trpc.useUtils();
  return trpc.import.assignAlbumTrack.useMutation({
    onError: (error) => errorToast(error, "dropImport.albumFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useLeaveDropImportAlbumGroup() {
  const utils = trpc.useUtils();
  return trpc.import.leaveAlbumGroup.useMutation({
    onError: (error) => errorToast(error, "dropImport.albumFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useDissolveDropImportAlbumGroup() {
  const utils = trpc.useUtils();
  return trpc.import.dissolveAlbumGroup.useMutation({
    onError: (error) => errorToast(error, "dropImport.albumFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useConfirmDropImportBatch() {
  const utils = trpc.useUtils();
  return trpc.import.confirmBatch.useMutation({
    onError: (error) => errorToast(error, "dropImport.addFailed"),
    onSettled: () => refreshBatch(utils),
  });
}

export function useUndoDropImport() {
  const utils = trpc.useUtils();
  return trpc.import.undo.useMutation({
    onError: (error) => errorToast(error, "dropImport.undoFailed"),
    onSettled: () => refreshBatch(utils),
  });
}
