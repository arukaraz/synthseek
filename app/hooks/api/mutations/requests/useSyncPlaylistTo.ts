import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { playbackServerName } from "@utils/playback-servers";
import { trpc } from "@utils/trpc";
import { toast } from "sonner";

export function useSyncPlaylistTo() {
  return trpc.requests.syncPlaylistTo.useMutation({
    onError: (error) => errorToast(error, "requests.syncPlaylistToFailed"),
    onSuccess: (data, variables) => {
      const server = playbackServerName(variables.server);
      const synced = i18n.t("mutations:requests.playlistSyncedTo", { server });
      if (data.waiting === 0) {
        toast.success(synced);
        return;
      }
      const pending = data.addedLater ? "requests.playlistSyncWaiting" : "requests.playlistSyncMissing";
      toast.success(synced, {
        description: i18n.t(`mutations:${pending}`, { count: data.waiting, server }),
      });
    },
  });
}
