import { toast } from "sonner";

import { DropImportFileStatus } from "@api/__generated__/types";
import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useMatchDropImportFile() {
  const utils = trpc.useUtils();

  return trpc.import.matchFile.useMutation({
    onSuccess: (result) => {
      if (result.status === DropImportFileStatus.enum.pending_match) {
        toast.warning(i18n.t("mutations:dropImport.fileStillDiffers"));
        return;
      }
      if (result.status === DropImportFileStatus.enum.awaiting_choice) {
        toast.info(i18n.t("mutations:dropImport.fileNeedsChoice"));
        return;
      }
      if (result.status === DropImportFileStatus.enum.failed) {
        toast.error(i18n.t("mutations:dropImport.matchFailed"));
        return;
      }
      toast.success(i18n.t("mutations:dropImport.fileMatched"));
    },
    onError: (error) => errorToast(error, "dropImport.matchFailed"),
    onSettled: () => {
      void utils.import.getBatch.invalidate();
    },
  });
}
