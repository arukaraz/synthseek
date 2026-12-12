import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useUpdateDatabaseCopiesKept() {
  const utils = trpc.useUtils();
  return trpc.settings.updateSystemDatabaseCopiesKept.useMutation({
    onSuccess: ({ removedCopies, failedCopies }) => {
      utils.settings.get.invalidate();
      utils.settings.disk.database.invalidate();
      utils.settings.disk.usage.invalidate();
      if (failedCopies > 0) {
        toast.warning(i18n.t("mutations:settings.databaseCopiesNotRemoved", { count: failedCopies }));
        return;
      }
      toast.success(
        removedCopies > 0
          ? i18n.t("mutations:settings.databaseCopiesRemoved", { count: removedCopies })
          : i18n.t("mutations:settings.databaseCopiesKeptSaved")
      );
    },
    onError: (error) => errorToast(error, "settings.databaseCopiesKeptFailed"),
  });
}
