import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { formatBytes, formatCount } from "@utils/formatters";
import { trpc } from "@utils/trpc";

export function useDeleteLeftover() {
  const utils = trpc.useUtils();
  return trpc.settings.disk.deleteLeftover.useMutation({
    onSuccess: ({ freedBytes }) => {
      utils.settings.disk.leftovers.invalidate();
      utils.settings.disk.usage.invalidate();
      utils.settings.disk.emptyFolders.invalidate();
      toast.success(i18n.t("mutations:settings.leftoverDeleted", { size: formatBytes(freedBytes) }));
    },
    onError: (error) => errorToast(error, "settings.leftoverDeleteFailed"),
  });
}

export function useRemoveEmptyFolders() {
  const utils = trpc.useUtils();
  return trpc.settings.disk.removeEmptyFolders.useMutation({
    onSuccess: ({ removedCount }) => {
      utils.settings.disk.emptyFolders.invalidate();
      utils.settings.disk.usage.invalidate();
      if (removedCount > 0) {
        toast.success(
          i18n.t("mutations:settings.emptyFoldersRemoved", {
            count: removedCount,
            formatted: formatCount(removedCount),
          })
        );
      } else {
        toast.info(i18n.t("mutations:settings.emptyFoldersNoneRemoved"));
      }
    },
    onError: (error) => errorToast(error, "settings.emptyFoldersRemoveFailed"),
  });
}
