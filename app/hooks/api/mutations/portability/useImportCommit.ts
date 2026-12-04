import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useImportCommit() {
  const utils = trpc.useUtils();

  return trpc.portability.commitImport.useMutation({
    onSuccess: () => {
      void utils.requests.invalidate();
    },
    onError: (error) => errorToast(error, "portability.importFailed"),
  });
}
