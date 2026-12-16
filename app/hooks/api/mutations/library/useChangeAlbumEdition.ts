import { toast } from "sonner";

import { useRefreshLibraryAfterFileJob } from "@hooks/api/queries/useLibraryFiles";
import i18n from "@locale";
import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useChangeAlbumEdition() {
  const utils = trpc.useUtils();
  const refreshLibrary = useRefreshLibraryAfterFileJob();
  return trpc.library.scan.changeEdition.useMutation({
    onSuccess: (result) => {
      if (result.outcome === "busy") {
        toast.warning(i18n.t("library:files.outcome.busy"));
        return;
      }
      if (result.outcome === "unchanged") {
        toast.info(i18n.t("library:dropImport.note.editionUnchanged"));
        return;
      }
      toast.success(i18n.t("library:dropImport.note.editionChanged"));
      refreshLibrary();
      void utils.library.scan.editionChanges.invalidate();
      void utils.library.scan.editionOptions.invalidate();
      void utils.contentDetail.albumDetail.invalidate();
    },
    onError: (error) => errorToast(error),
  });
}
