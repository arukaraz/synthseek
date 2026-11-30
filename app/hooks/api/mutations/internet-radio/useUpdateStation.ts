import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useUpdateStation() {
  const utils = trpc.useUtils();

  return trpc.internetRadio.update.useMutation({
    onSuccess: (result) => {
      if (result.kind === "updated") void utils.internetRadio.list.invalidate();
    },
    onError: (error) => errorToast(error),
  });
}
