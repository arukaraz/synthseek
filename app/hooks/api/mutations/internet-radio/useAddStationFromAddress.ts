import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";
import { toast } from "sonner";

export function useAddStationFromAddress() {
  const utils = trpc.useUtils();

  return trpc.internetRadio.addFromAddress.useMutation({
    onSuccess: (result) => {
      if (result.kind !== "added") return;
      toast.success(i18n.t("library:stations.toast.added"));
      void utils.internetRadio.list.invalidate();
    },
    onError: (error) => errorToast(error),
  });
}
