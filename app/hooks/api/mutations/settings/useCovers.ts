import { toast } from "sonner";

import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { formatCount } from "@utils/formatters";
import { trpc } from "@utils/trpc";

export function useClearCovers() {
  const utils = trpc.useUtils();
  return trpc.settings.disk.clearCovers.useMutation({
    onSuccess: ({ removedFiles }) => {
      utils.settings.disk.covers.invalidate();
      utils.settings.disk.usage.invalidate();
      toast.success(
        i18n.t("mutations:settings.coversCleared", { count: removedFiles, formatted: formatCount(removedFiles) })
      );
    },
    onError: (error) => errorToast(error, "settings.coversClearFailed"),
  });
}

export function useUpdateArtworkCacheMaxSize() {
  const utils = trpc.useUtils();
  return trpc.settings.updateSystemArtworkCacheMaxSize.useMutation({
    onSuccess: () => {
      utils.settings.get.invalidate();
      utils.settings.disk.covers.invalidate();
      utils.settings.disk.usage.invalidate();
      toast.success(i18n.t("mutations:settings.coversLimitSaved"));
    },
    onError: (error) => errorToast(error, "settings.coversLimitFailed"),
  });
}
