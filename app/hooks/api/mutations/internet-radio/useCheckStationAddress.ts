import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useCheckStationAddress() {
  return trpc.internetRadio.checkAddress.useMutation({
    onError: (error) => errorToast(error),
  });
}
