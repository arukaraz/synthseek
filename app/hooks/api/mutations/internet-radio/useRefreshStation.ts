import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";
import { toast } from "sonner";

import { directoryUnavailableToast, refusalToast } from "./helpers";

export function useRefreshStation() {
  const utils = trpc.useUtils();

  return trpc.internetRadio.refresh.useMutation({
    onSuccess: (result) => {
      if (result.kind === "refreshed") {
        toast.success(i18n.t("library:stations.toast.refreshed"));
        void utils.internetRadio.list.invalidate();
      } else if (result.kind === "unchanged") {
        toast.info(i18n.t("library:stations.toast.unchanged"));
      } else if (result.kind === "notInDirectory") {
        toast.error(i18n.t("library:stations.toast.notInDirectory"));
      } else if (result.kind === "directoryUnavailable") {
        directoryUnavailableToast();
      } else {
        refusalToast(result.reason, false);
      }
    },
    onError: (error) => errorToast(error),
  });
}
