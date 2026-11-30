import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useRemoveStation(onRemoved: (stationId: string) => void) {
  const utils = trpc.useUtils();

  return trpc.internetRadio.remove.useMutation({
    onSuccess: (_removed, station) => onRemoved(station.id),
    onError: (error) => errorToast(error),
    onSettled: () => {
      void utils.internetRadio.list.invalidate();
    },
  });
}
