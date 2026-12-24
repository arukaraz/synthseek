import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

function useSmartInvalidation() {
  const utils = trpc.useUtils();
  return () =>
    Promise.all([
      utils.contentDetail.playlistDetail.invalidate(),
      utils.playlists.versions.invalidate(),
      utils.playlists.versionTracks.invalidate(),
      utils.library.getPlaylists.invalidate(),
      utils.widgets.data.invalidate(),
      utils.widgets.setList.invalidate(),
      utils.widgets.list.invalidate(),
    ]);
}

export function useCreateWorkshopPlaylist() {
  const invalidate = useSmartInvalidation();
  return trpc.playlists.create.useMutation({
    onSuccess: () => {
      void invalidate();
      toast.success(i18n.t("mutations:playlists.created"));
    },
    onError: (error) => errorToast(error, "playlists.createFailed"),
  });
}

export function useUpdateSmartSet() {
  const invalidate = useSmartInvalidation();
  return trpc.playlists.updateSmartSet.useMutation({
    onSuccess: () => {
      toast.success(i18n.t("mutations:playlists.ruleSaved"));
      return invalidate();
    },
    onError: (error) => errorToast(error, "playlists.ruleSaveFailed"),
  });
}

export function useSetSlotOrigin() {
  const invalidate = useSmartInvalidation();
  return trpc.widgets.setSlotOrigin.useMutation({
    onSuccess: () => {
      toast.success(i18n.t("mutations:playlists.ruleSaved"));
      return invalidate();
    },
    onError: (error) => errorToast(error, "playlists.ruleSaveFailed"),
  });
}

export function useKeepVersion() {
  const invalidate = useSmartInvalidation();
  return trpc.playlists.keepVersion.useMutation({
    onSuccess: ({ missing }) => {
      if (missing > 0) toast.warning(i18n.t("mutations:widgets.setRestoredMissing", { count: missing }));
      return invalidate();
    },
    onError: (error) => errorToast(error, "widgets.setRestoreFailed"),
  });
}

export function useSaveVersionAsManual() {
  const utils = trpc.useUtils();
  return trpc.playlists.saveVersionAsManual.useMutation({
    onSuccess: () => void utils.library.getPlaylists.invalidate(),
    onError: (error) => errorToast(error, "widgets.setCopyFailed"),
  });
}
