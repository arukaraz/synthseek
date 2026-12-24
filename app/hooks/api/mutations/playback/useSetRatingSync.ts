import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useSetRatingSync() {
  const utils = trpc.useUtils();
  return trpc.playback.sources.setRatingSync.useMutation({
    onSuccess: (accounts) => utils.playback.sources.accounts.setData(undefined, accounts),
    onError: (error) => errorToast(error, "playback.listeningSaveFailed"),
  });
}
