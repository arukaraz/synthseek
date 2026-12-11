import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useClearLogs() {
  const utils = trpc.useUtils();
  return trpc.logs.clear.useMutation({
    onSuccess: () => {
      utils.logs.status.invalidate();
      utils.logs.tail.invalidate();
      toast.success(i18n.t("mutations:settings.logsCleared"));
    },
    onError: (error) => errorToast(error, "settings.logsClearFailed"),
  });
}

export function useUpdateLogMaxSize() {
  const utils = trpc.useUtils();
  return trpc.settings.updateSystemLogMaxSize.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.logs.status.invalidate();
      toast.success(i18n.t("mutations:settings.logLimitSaved"));
    },
    onError: (error) => errorToast(error, "settings.logLimitFailed"),
  });
}
