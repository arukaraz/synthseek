import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useClearCatalogData() {
  const utils = trpc.useUtils();
  return trpc.settings.disk.clearCatalogData.useMutation({
    onSuccess: ({ removedEntries }) => {
      utils.settings.disk.catalogData.invalidate();
      utils.settings.disk.usage.invalidate();
      toast.success(i18n.t("mutations:settings.catalogCleared", { count: removedEntries }));
    },
    onError: (error) => errorToast(error, "settings.catalogClearFailed"),
  });
}
