import { vi } from "vitest";

interface StepOptions {
  onSuccess?: () => void;
}

function stepSpy() {
  return vi.fn((_input: unknown, options?: StepOptions) => options?.onSuccess?.());
}

export const steps = {
  match: stepSpy(),
  saveOwn: stepSpy(),
  keepOwn: stepSpy(),
  discard: stepSpy(),
  discardMany: stepSpy(),
  restore: stepSpy(),
  collision: stepSpy(),
  twinKeep: stepSpy(),
  twinSwap: stepSpy(),
  edition: stepSpy(),
  assign: stepSpy(),
  leave: stepSpy(),
  dissolve: stepSpy(),
  confirm: stepSpy(),
  undo: stepSpy(),
};

export const session = {
  role: "trusted",
  pending: false,
};

export const queries = {
  candidates: { data: undefined as unknown, isLoading: false, isError: false },
  candidateArgs: vi.fn(),
  albumGroup: { data: undefined as unknown, isError: false },
  coverUpload: vi.fn(async (_fileId: string, _image: File) => true),
};

function mutation(spy: ReturnType<typeof stepSpy>) {
  return () => ({ mutate: spy, isPending: session.pending });
}

export const apiHooks = {
  useMatchDropImportFile: mutation(steps.match),
  useSaveDropImportOwnTags: mutation(steps.saveOwn),
  useKeepDropImportOwnTags: mutation(steps.keepOwn),
  useDiscardDropImportFile: mutation(steps.discard),
  useDiscardDropImportFiles: mutation(steps.discardMany),
  useRestoreDropImportFile: mutation(steps.restore),
  useResolveDropImportCollision: mutation(steps.collision),
  useKeepDropImportTwin: mutation(steps.twinKeep),
  useSwapDropImportTwin: mutation(steps.twinSwap),
  useSetDropImportAlbumEdition: mutation(steps.edition),
  useAssignDropImportAlbumTrack: mutation(steps.assign),
  useLeaveDropImportAlbumGroup: mutation(steps.leave),
  useDissolveDropImportAlbumGroup: mutation(steps.dissolve),
  useConfirmDropImportBatch: mutation(steps.confirm),
  useUndoDropImport: mutation(steps.undo),
  useDropImportCoverUpload: () => ({ upload: queries.coverUpload, isUploading: false }),
  useDropImportSongCandidates: (fileId: string, query: string, enabled: boolean) => {
    queries.candidateArgs(fileId, query, enabled);
    return queries.candidates;
  },
  useDropImportAlbumGroup: () => queries.albumGroup,
};

export const authProvider = {
  useAuthContext: () => ({ currentUser: { id: "user-a", role: session.role } }),
};

export function resetApiHooks(): void {
  vi.clearAllMocks();
  session.role = "trusted";
  session.pending = false;
  queries.candidates = { data: undefined, isLoading: false, isError: false };
  queries.albumGroup = { data: undefined, isError: false };
}
