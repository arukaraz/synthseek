import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";
import { toast } from "sonner";

import { directoryUnavailableToast, refusalToast } from "./helpers";

export function useAddStationFromDirectory() {
  const utils = trpc.useUtils();

  return trpc.internetRadio.addFromDirectory.useMutation({
    onSuccess: (result) => {
      if (result.kind === "added") {
        void utils.internetRadio.list.invalidate();
        return;
      }
      if (result.kind === "refused") refusalToast(result.reason, true);
      else if (result.kind === "directoryUnavailable") directoryUnavailableToast();
      else toast.error(i18n.t("library:stations.toast.notInDirectory"));
    },
    onError: (error) => errorToast(error),
  });
}
