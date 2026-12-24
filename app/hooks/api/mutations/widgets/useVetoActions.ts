import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useSaveVeto() {
  const utils = trpc.useUtils();
  return trpc.widgets.saveVeto.useMutation({
    onSuccess: () => void utils.widgets.veto.invalidate(),
    onError: (error) => errorToast(error, "widgets.vetoFailed"),
  });
}

function useNeverInvalidation() {
  const utils = trpc.useUtils();
  return () => {
    void utils.widgets.data.invalidate();
    void utils.widgets.setList.invalidate();
    void utils.widgets.list.invalidate();
  };
}

export function useBanTrack() {
  const invalidate = useNeverInvalidation();
  return trpc.widgets.banTrack.useMutation({
    onSuccess: () => {
      invalidate();
      toast.success(i18n.t("mutations:widgets.trackBanned"));
    },
    onError: (error) => errorToast(error, "widgets.vetoFailed"),
  });
}

export function useBanArtist() {
  const invalidate = useNeverInvalidation();
  return trpc.widgets.banArtist.useMutation({
    onSuccess: (_, { artist }) => {
      invalidate();
      toast.success(i18n.t("mutations:widgets.artistBanned", { artist }));
    },
    onError: (error) => errorToast(error, "widgets.vetoFailed"),
  });
}
